import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../redis/server/getRedisClient.ts'), () => ({
  getRedisClient: vitest.fn(),
}));

import { type RedisClientType } from 'redis';

import { getRedisClient } from '../../redis/server/getRedisClient.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { claimPendingCartItem } from './claimPendingCartItem.ts';

const KEY_FIXTURE: string = `web:pending-cart-item:${CartFixtures.anyPendingItem.id}`;
const UUID_PATTERN: RegExp = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const ITEM_ID_FIXTURE: string = CartFixtures.anyPendingItem.id;

describe(claimPendingCartItem, () => {
  let evalMock: Mock<() => Promise<number>>;
  let setMock: Mock<(key: string, value: string) => Promise<string | null>>;

  beforeAll(() => {
    evalMock = vitest.fn();
    setMock = vitest.fn();
    (getRedisClient as Mock<typeof getRedisClient>).mockResolvedValue({
      eval: evalMock,
      set: setMock,
    } as unknown as RedisClientType);
  });

  describe.each<[string, string | null, boolean]>([
    ['"OK"', 'OK', true],
    ['null, because the item is claimed', null, false],
  ])(
    'when called, and redisClient.set() resolves %s',
    (_: string, replyFixture: string | null, expectedValue: boolean) => {
      let result: unknown;

      beforeAll(async () => {
        setMock.mockResolvedValueOnce(replyFixture);

        result = await claimPendingCartItem(ITEM_ID_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should set the key only when there is none, and for longer than the cookie lives', () => {
        expect(setMock).toHaveBeenCalledExactlyOnceWith(
          KEY_FIXTURE,
          expect.stringMatching(UUID_PATTERN),
          { condition: 'NX', expiration: { type: 'EX', value: 86_400 } },
        );
      });

      it('should release nothing', () => {
        expect(evalMock).not.toHaveBeenCalled();
      });

      it('should return whether this request claimed it', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: expectedValue });
      });
    },
  );

  describe.each<[string, () => Promise<number>]>([
    ['resolves', async (): Promise<number> => 1],
    [
      'rejects',
      async (): Promise<number> => {
        throw new Error('offline');
      },
    ],
  ])(
    'when called, and redisClient.set() rejects, and redisClient.eval() %s',
    (_: string, releaseFixture: () => Promise<number>) => {
      let result: unknown;

      beforeAll(async () => {
        setMock.mockRejectedValueOnce(new Error('offline'));
        evalMock.mockImplementationOnce(releaseFixture);

        result = await claimPendingCartItem(ITEM_ID_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the key only while it has the value of this request', () => {
        expect(evalMock).toHaveBeenCalledExactlyOnceWith(
          expect.stringContaining("redis.call('GET', KEYS[1]) == ARGV[1]"),
          {
            arguments: [setMock.mock.calls[0]?.[1]],
            keys: [KEY_FIXTURE],
          },
        );
      });

      it('should return a "service-unavailable" failure', () => {
        expect(result).toStrictEqual({
          code: 'service-unavailable',
          isSuccess: false,
        });
      });
    },
  );
});
