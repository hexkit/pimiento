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

vitest.mock(import('next/headers'), () => ({ cookies: vitest.fn() }));

import { cookies } from 'next/headers';

import { SessionFixtures } from '../fixtures/SessionFixtures.ts';
import {
  deleteSessionCookie,
  readSessionCookie,
  writeSessionCookie,
} from './sessionCookie.ts';

type CookieStore = Awaited<ReturnType<typeof cookies>>;

describe('sessionCookie', () => {
  let cookieStoreMock: Mocked<Pick<CookieStore, 'delete' | 'get' | 'set'>>;

  beforeAll(() => {
    cookieStoreMock = {
      delete: vitest.fn(),
      get: vitest.fn(),
      set: vitest.fn(),
    };

    (cookies as Mock<typeof cookies>).mockResolvedValue(
      cookieStoreMock as unknown as CookieStore,
    );
  });

  describe(deleteSessionCookie, () => {
    describe('when called', () => {
      beforeAll(async () => {
        await deleteSessionCookie();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call cookieStore.delete()', () => {
        expect(cookieStoreMock.delete).toHaveBeenCalledExactlyOnceWith(
          'pimiento_session',
        );
      });
    });
  });

  describe(readSessionCookie, () => {
    describe('when called, and cookieStore.get() returns undefined', () => {
      let result: unknown;

      beforeAll(async () => {
        cookieStoreMock.get.mockReturnValueOnce(undefined);

        result = await readSessionCookie();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call cookieStore.get()', () => {
        expect(cookieStoreMock.get).toHaveBeenCalledExactlyOnceWith(
          'pimiento_session',
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and cookieStore.get() returns a cookie', () => {
      let result: unknown;

      beforeAll(async () => {
        cookieStoreMock.get.mockReturnValueOnce({
          name: 'pimiento_session',
          value: SessionFixtures.anySessionId,
        });

        result = await readSessionCookie();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the session id', () => {
        expect(result).toBe(SessionFixtures.anySessionId);
      });
    });
  });

  describe(writeSessionCookie, () => {
    describe('when called', () => {
      beforeAll(async () => {
        await writeSessionCookie(
          SessionFixtures.anySessionId,
          new Date(SessionFixtures.any.expiresAt),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call cookieStore.set() with an HTTP-only cookie that expires with the session', () => {
        expect(cookieStoreMock.set).toHaveBeenCalledExactlyOnceWith(
          'pimiento_session',
          SessionFixtures.anySessionId,
          {
            expires: new Date(SessionFixtures.any.expiresAt),
            httpOnly: true,
            path: '/',
            sameSite: 'lax',
            secure: false,
          },
        );
      });
    });
  });
});
