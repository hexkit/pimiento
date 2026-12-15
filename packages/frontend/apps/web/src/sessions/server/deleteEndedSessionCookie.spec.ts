import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./sessionCookie.ts'), () => ({
  deleteSessionCookie: vitest.fn(),
  readSessionCookie: vitest.fn(),
}));
vitest.mock(import('./sessionRedisStore.ts'), () => ({
  findSession: vitest.fn(),
}));

import { SessionFixtures } from '../fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import { deleteEndedSessionCookie } from './deleteEndedSessionCookie.ts';
import { deleteSessionCookie, readSessionCookie } from './sessionCookie.ts';
import { findSession } from './sessionRedisStore.ts';

function arrangeSessionCookie(): void {
  (readSessionCookie as Mock<typeof readSessionCookie>).mockResolvedValueOnce(
    SessionFixtures.anySessionId,
  );
}

describe(deleteEndedSessionCookie, () => {
  describe('when called, and readSessionCookie() returns undefined', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      await deleteEndedSessionCookie();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call findSession()', () => {
      expect(findSession).not.toHaveBeenCalled();
    });

    it('should not call deleteSessionCookie()', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });
  });

  describe('when called, and findSession() resolves undefined', () => {
    beforeAll(async () => {
      arrangeSessionCookie();
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        undefined,
      );

      await deleteEndedSessionCookie();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findSession()', () => {
      expect(findSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call deleteSessionCookie()', () => {
      expect(deleteSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('when called, and findSession() resolves a session', () => {
    beforeAll(async () => {
      arrangeSessionCookie();
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );

      await deleteEndedSessionCookie();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep the session cookie', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });
  });

  describe('when called, and findSession() throws a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeSessionCookie();
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await deleteEndedSessionCookie();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep the session cookie', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe('when called, and findSession() throws another error', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('unexpected');

      arrangeSessionCookie();
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await deleteEndedSessionCookie();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep the session cookie', () => {
      expect(deleteSessionCookie).not.toHaveBeenCalled();
    });

    it('should throw the error', () => {
      expect(result).toBe(errorFixture);
    });
  });
});
