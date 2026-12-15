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
vitest.mock(import('../../sessions/server/sessionCookie.ts'), () => ({
  deleteSessionCookie: vitest.fn(),
  readSessionCookie: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionRedisStore.ts'), () => ({
  deleteSession: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import {
  deleteSessionCookie,
  readSessionCookie,
} from '../../sessions/server/sessionCookie.ts';
import { deleteSession } from '../../sessions/server/sessionRedisStore.ts';
import { type SignOutState } from '../models/SignOutState.ts';
import { signOut } from './signOut.ts';

const PREVIOUS_STATE_FIXTURE: SignOutState = { failureCode: undefined };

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

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe('when called, and deleteSession() resolves', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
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

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/');
    });
  });

  describe('when called, and deleteSession() throws a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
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

      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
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
