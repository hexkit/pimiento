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

vitest.mock(import('../../redis/server/getRedisClient.ts'), () => ({
  getRedisClient: vitest.fn(),
}));

import { type RedisClientType } from 'redis';

import { getRedisClient } from '../../redis/server/getRedisClient.ts';
import { hashSessionId } from '../calculations/hashSessionId.ts';
import { SessionFixtures } from '../fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import {
  createSession,
  deleteSession,
  findSession,
} from './sessionRedisStore.ts';

const SESSION_ID_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;

describe('sessionRedisStore', () => {
  let redisClientMock: Mocked<Pick<RedisClientType, 'del' | 'get' | 'set'>>;

  beforeAll(() => {
    redisClientMock = {
      del: vitest.fn(),
      get: vitest.fn(),
      set: vitest.fn(),
    } as Partial<Mocked<RedisClientType>> as Mocked<
      Pick<RedisClientType, 'del' | 'get' | 'set'>
    >;

    (getRedisClient as Mock<typeof getRedisClient>).mockResolvedValue(
      redisClientMock as unknown as RedisClientType,
    );
  });

  describe(createSession, () => {
    describe('when called, and redisClient.set() resolves', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result = await createSession(SessionFixtures.any);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return a random 256 bit session id', () => {
        expect(result).toMatch(SESSION_ID_PATTERN);
      });

      it('should call redisClient.set() with the hashed id and the session expiry', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `web:session:${hashSessionId(result as string)}`,
          JSON.stringify(SessionFixtures.any),
          {
            expiration: {
              type: 'PXAT',
              value: Date.parse(SessionFixtures.any.expiresAt),
            },
          },
        );
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockRejectedValueOnce(new Error('offline'));

        try {
          await createSession(SessionFixtures.any);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a SessionStoreUnavailableError', () => {
        expect(result).toBeInstanceOf(SessionStoreUnavailableError);
      });
    });
  });

  describe(deleteSession, () => {
    describe('when called, and redisClient.del() resolves', () => {
      beforeAll(async () => {
        redisClientMock.del.mockResolvedValueOnce(1);

        await deleteSession(SessionFixtures.anySessionId);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.del() with the hashed id', () => {
        expect(redisClientMock.del).toHaveBeenCalledExactlyOnceWith(
          `web:session:${hashSessionId(SessionFixtures.anySessionId)}`,
        );
      });
    });

    describe('when called, and redisClient.del() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.del.mockRejectedValueOnce(new Error('offline'));

        try {
          await deleteSession(SessionFixtures.anySessionId);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a SessionStoreUnavailableError', () => {
        expect(result).toBeInstanceOf(SessionStoreUnavailableError);
      });
    });
  });

  describe(findSession, () => {
    describe('when called', () => {
      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(null);

        await findSession(SessionFixtures.anySessionId);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.get() with the hashed id', () => {
        expect(redisClientMock.get).toHaveBeenCalledExactlyOnceWith(
          `web:session:${hashSessionId(SessionFixtures.anySessionId)}`,
        );
      });
    });

    describe('when called, and redisClient.get() resolves null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(null);

        result = await findSession(SessionFixtures.anySessionId);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves a session', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify(SessionFixtures.any),
        );

        result = await findSession(SessionFixtures.anySessionId);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the Session', () => {
        expect(result).toStrictEqual(SessionFixtures.any);
      });
    });

    describe('when called, and redisClient.get() resolves a session without an access token', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify(SessionFixtures.withoutAccessToken),
        );

        result = await findSession(SessionFixtures.anySessionId);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and getRedisClient() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        (getRedisClient as Mock<typeof getRedisClient>).mockRejectedValueOnce(
          new Error('invalid environment'),
        );

        try {
          await findSession(SessionFixtures.anySessionId);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a SessionStoreUnavailableError', () => {
        expect(result).toBeInstanceOf(SessionStoreUnavailableError);
      });
    });
  });
});
