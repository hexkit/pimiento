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
  readSessionCookie: vitest.fn(),
}));
vitest.mock(import('./sessionRedisStore.ts'), () => ({
  findSession: vitest.fn(),
}));

import { SessionFixtures } from '../fixtures/SessionFixtures.ts';
import { type Session } from '../models/Session.ts';
import { getCurrentSession } from './getCurrentSession.ts';
import { readSessionCookie } from './sessionCookie.ts';
import { findSession } from './sessionRedisStore.ts';

describe(getCurrentSession, () => {
  describe('when called, and readSessionCookie() returns undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      result = await getCurrentSession();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call findSession()', () => {
      expect(findSession).not.toHaveBeenCalled();
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe('when called, and readSessionCookie() returns a session id', () => {
    let sessionFixture: Session;

    let result: unknown;

    beforeAll(async () => {
      sessionFixture = SessionFixtures.any;

      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        sessionFixture,
      );

      result = await getCurrentSession();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findSession()', () => {
      expect(findSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should return the Session', () => {
      expect(result).toBe(sessionFixture);
    });
  });
});
