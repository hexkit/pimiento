import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

vitest.mock(import('redis'), () => ({ createClient: vitest.fn() }));
vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));

import { createClient, type RedisClientType } from 'redis';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';

type GetRedisClient = () => Promise<RedisClientType>;

async function importGetRedisClient(): Promise<GetRedisClient> {
  vitest.resetModules();

  const { getRedisClient }: { getRedisClient: GetRedisClient } =
    await import('./getRedisClient.ts');

  return getRedisClient;
}

describe('getRedisClient', () => {
  let redisClientMock: Mocked<Pick<RedisClientType, 'connect' | 'on'>>;

  beforeAll(() => {
    redisClientMock = {
      connect: vitest.fn(),
      on: vitest.fn(),
    };
  });

  describe('when called twice', () => {
    let firstResult: unknown;
    let secondResult: unknown;

    beforeAll(async () => {
      const getRedisClient: GetRedisClient = await importGetRedisClient();

      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (createClient as Mock).mockReturnValueOnce(redisClientMock);
      redisClientMock.connect.mockResolvedValueOnce(
        redisClientMock as unknown as RedisClientType,
      );

      firstResult = await getRedisClient();
      secondResult = await getRedisClient();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createClient() once', () => {
      expect(createClient).toHaveBeenCalledExactlyOnceWith({
        commandsQueueMaxLength: 1000,
        disableOfflineQueue: true,
        url: WebEnvironmentFixtures.any.redisUrl,
      });
    });

    it('should call redisClient.on() to ignore client errors', () => {
      expect(redisClientMock.on).toHaveBeenCalledExactlyOnceWith(
        'error',
        expect.any(Function),
      );
    });

    it('should call redisClient.connect()', () => {
      expect(redisClientMock.connect).toHaveBeenCalledExactlyOnceWith();
    });

    it('should return the same client', () => {
      expect(firstResult).toBe(redisClientMock);
      expect(secondResult).toBe(redisClientMock);
    });
  });

  describe('when called, and redisClient.connect() rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      const getRedisClient: GetRedisClient = await importGetRedisClient();

      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (createClient as Mock).mockReturnValueOnce(redisClientMock);
      redisClientMock.connect.mockRejectedValueOnce(new Error('offline'));

      result = await getRedisClient();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the client, which keeps connecting', () => {
      expect(result).toBe(redisClientMock);
    });
  });
});
