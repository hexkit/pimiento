import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn<() => never>(),
}));
vitest.mock(import('../../carts/server/pendingCartItemsCookie.ts'), () => ({
  deletePendingCartItemsCookie: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionCookie.ts'), () => ({
  deleteSessionCookie: vitest.fn(),
  readSessionCookie: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionRedisStore.ts'), () => ({
  deleteSession: vitest.fn(),
  findSession: vitest.fn(),
}));
vitest.mock(import('../server/revokeAccessToken.ts'), () => ({
  revokeAccessToken: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { deletePendingCartItemsCookie } from '../../carts/server/pendingCartItemsCookie.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiFailure } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import {
  deleteSessionCookie,
  readSessionCookie,
} from '../../sessions/server/sessionCookie.ts';
import {
  deleteSession,
  findSession,
} from '../../sessions/server/sessionRedisStore.ts';
import { type SignOutState } from '../models/SignOutState.ts';
import { revokeAccessToken } from '../server/revokeAccessToken.ts';
import { signOut } from './signOut.ts';

const PREVIOUS_STATE_FIXTURE: SignOutState = { failureCode: undefined };

function arrangeSession(): void {
  (readSessionCookie as Mock<typeof readSessionCookie>).mockResolvedValueOnce(
    SessionFixtures.anySessionId,
  );
  (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
    SessionFixtures.any,
  );
}

describe(signOut, () => {
  describe('when called, and readSessionCookie() returns undefined', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revokeAccessToken()', () => {
      expect(revokeAccessToken).not.toHaveBeenCalled();
    });

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should delete the cookie of the item that waits', () => {
      expect(deletePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe('when called, and findSession() resolves undefined', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        undefined,
      );
      (deleteSession as Mock<typeof deleteSession>).mockResolvedValueOnce(
        undefined,
      );

      await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revokeAccessToken()', () => {
      expect(revokeAccessToken).not.toHaveBeenCalled();
    });

    it('should call deleteSession()', () => {
      expect(deleteSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call deleteSessionCookie()', () => {
      expect(deleteSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should delete the cookie of the item that waits', () => {
      expect(deletePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe('when called, and revokeAccessToken() resolves a success', () => {
    beforeAll(async () => {
      arrangeSession();
      (
        revokeAccessToken as Mock<typeof revokeAccessToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);
      (deleteSession as Mock<typeof deleteSession>).mockResolvedValueOnce(
        undefined,
      );

      await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findSession()', () => {
      expect(findSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call revokeAccessToken() with the session token', () => {
      expect(revokeAccessToken).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
      );
    });

    it('should call deleteSession()', () => {
      expect(deleteSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call deleteSessionCookie()', () => {
      expect(deleteSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should delete the cookie of the item that waits', () => {
      expect(deletePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe('when called, and revokeAccessToken() resolves an "authentication-required" failure', () => {
    beforeAll(async () => {
      arrangeSession();
      (
        revokeAccessToken as Mock<typeof revokeAccessToken>
      ).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (deleteSession as Mock<typeof deleteSession>).mockResolvedValueOnce(
        undefined,
      );

      await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteSession()', () => {
      expect(deleteSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call deleteSessionCookie()', () => {
      expect(deleteSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should delete the cookie of the item that waits', () => {
      expect(deletePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe.each<[string, HttpApiFailure]>([
    [
      '"service-unavailable"',
      { code: 'service-unavailable', isSuccess: false },
    ],
    ['"unreachable"', { code: 'unreachable', isSuccess: false }],
  ])(
    'when called, and revokeAccessToken() resolves a %s failure',
    (_: string, failureFixture: HttpApiFailure) => {
      let result: unknown;

      beforeAll(async () => {
        arrangeSession();
        (
          revokeAccessToken as Mock<typeof revokeAccessToken>
        ).mockResolvedValueOnce(failureFixture);

        result = await signOut(PREVIOUS_STATE_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should keep the session', () => {
        expect(deleteSession).not.toHaveBeenCalled();
      });

      it('should keep the session cookie', () => {
        expect(deleteSessionCookie).not.toHaveBeenCalled();
      });

      it('should not call redirect()', () => {
        expect(redirect).not.toHaveBeenCalled();
      });

      it('should return a "service-unavailable" SignOutState', () => {
        const expected: SignOutState = { failureCode: 'service-unavailable' };

        expect(result).toStrictEqual(expected);
      });
    },
  );

  describe('when called, and findSession() throws a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revokeAccessToken()', () => {
      expect(revokeAccessToken).not.toHaveBeenCalled();
    });

    it('should keep the session cookie', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });

    it('should return a "service-unavailable" SignOutState', () => {
      const expected: SignOutState = { failureCode: 'service-unavailable' };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and deleteSession() throws a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeSession();
      (
        revokeAccessToken as Mock<typeof revokeAccessToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);
      (deleteSession as Mock<typeof deleteSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await signOut(PREVIOUS_STATE_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep the session cookie', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });

    it('should return a "service-unavailable" SignOutState', () => {
      const expected: SignOutState = { failureCode: 'service-unavailable' };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and deleteSession() throws another error', () => {
    let errorFixture: Error;

    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('unexpected');

      arrangeSession();
      (
        revokeAccessToken as Mock<typeof revokeAccessToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);
      (deleteSession as Mock<typeof deleteSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await signOut(PREVIOUS_STATE_FIXTURE);
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw the error', () => {
      expect(result).toBe(errorFixture);
    });
  });
});
