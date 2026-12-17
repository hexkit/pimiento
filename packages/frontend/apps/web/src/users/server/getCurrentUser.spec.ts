import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));
vitest.mock(import('../../http/api/getFromHttpApi.ts'), () => ({
  getFromHttpApi: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionCookie.ts'), () => ({
  readSessionCookie: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionRedisStore.ts'), () => ({
  deleteSession: vitest.fn(),
  findSession: vitest.fn(),
}));

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import { readSessionCookie } from '../../sessions/server/sessionCookie.ts';
import {
  deleteSession,
  findSession,
} from '../../sessions/server/sessionRedisStore.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { CurrentUserUnavailableError } from '../models/CurrentUserUnavailableError.ts';
import { getCurrentUser } from './getCurrentUser.ts';

function arrangeSession(): void {
  (readSessionCookie as Mock<typeof readSessionCookie>).mockResolvedValueOnce(
    SessionFixtures.anySessionId,
  );
  (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
    SessionFixtures.any,
  );
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(getCurrentUser, () => {
  describe('when called, and readSessionCookie() returns undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      result = await getCurrentUser();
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

  describe('when called, and findSession() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        undefined,
      );

      result = await getCurrentUser();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call getFromHttpApi()', () => {
      expect(getFromHttpApi).not.toHaveBeenCalled();
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe('when called, and findSession() throws a SessionStoreUnavailableError', () => {
    let errorFixture: SessionStoreUnavailableError;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new SessionStoreUnavailableError();

      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await getCurrentUser();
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

  describe('when called, and getFromHttpApi() resolves a user', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeSession();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: UserFixtures.withEmailVerifiedFalse,
      });

      result = await getCurrentUser();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findSession()', () => {
      expect(findSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should call getFromHttpApi() with the server-side API URL and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/users/me',
        { authorization: `Bearer ${SessionFixtures.any.accessToken}` },
      );
    });

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should return the user', () => {
      expect(result).toStrictEqual(UserFixtures.withEmailVerifiedFalse);
    });
  });

  describe('when called, and getFromHttpApi() resolves an "authentication-required" failure', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeSession();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (deleteSession as Mock<typeof deleteSession>).mockResolvedValueOnce(
        undefined,
      );

      result = await getCurrentUser();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteSession()', () => {
      expect(deleteSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe('when called, and getFromHttpApi() resolves another failure', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeSession();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      try {
        await getCurrentUser();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should throw a CurrentUserUnavailableError with the failure code', () => {
      expect(result).toStrictEqual(
        new CurrentUserUnavailableError(HttpApiResultFixtures.anyFailure.code),
      );
      expect((result as CurrentUserUnavailableError).code).toBe(
        HttpApiResultFixtures.anyFailure.code,
      );
    });
  });
});
