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
  deleteSession: vitest.fn(),
  findSession: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import { callWithSessionToken } from './callWithSessionToken.ts';
import { readSessionCookie } from './sessionCookie.ts';
import { deleteSession, findSession } from './sessionRedisStore.ts';

describe(callWithSessionToken, () => {
  let callMock: Mock<(accessToken: string) => Promise<HttpApiResult<unknown>>>;

  beforeAll(() => {
    callMock = vitest.fn();
  });

  describe('when called, and readSessionCookie() returns undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call the call', () => {
      expect(callMock).not.toHaveBeenCalled();
    });

    it('should return an "authentication-required" failure', () => {
      expect(result).toStrictEqual(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
    });
  });

  describe('when called, and findSession() rejects a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call the call', () => {
      expect(callMock).not.toHaveBeenCalled();
    });

    it('should return a "service-unavailable" failure', () => {
      const expected: HttpApiResult<unknown> = {
        code: 'service-unavailable',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and findSession() rejects another error', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('unexpected');

      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await callWithSessionToken(callMock);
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

  describe('when called, and findSession() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        undefined,
      );

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call the call', () => {
      expect(callMock).not.toHaveBeenCalled();
    });

    it('should return an "authentication-required" failure', () => {
      expect(result).toStrictEqual(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
    });
  });

  describe('when called, and the call resolves a success', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );
      callMock.mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the call with the session token', () => {
      expect(callMock).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
      );
    });

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });

  describe('when called, and the call resolves another failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );
      callMock.mockResolvedValueOnce(HttpApiResultFixtures.withCodeForbidden);

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call deleteSession()', () => {
      expect(deleteSession).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withCodeForbidden);
    });
  });

  describe('when called, and the call resolves an "authentication-required" failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );
      callMock.mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (deleteSession as Mock<typeof deleteSession>).mockResolvedValueOnce(
        undefined,
      );

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteSession()', () => {
      expect(deleteSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
      );
    });

    it('should return an "authentication-required" failure', () => {
      expect(result).toStrictEqual(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
    });
  });

  describe('when called, and the call resolves an "authentication-required" failure, and deleteSession() rejects a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );
      callMock.mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (deleteSession as Mock<typeof deleteSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await callWithSessionToken(callMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return an "authentication-required" failure', () => {
      expect(result).toStrictEqual(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
    });
  });

  describe('when called, and the call resolves an "authentication-required" failure, and deleteSession() rejects another error', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('unexpected');

      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);
      (findSession as Mock<typeof findSession>).mockResolvedValueOnce(
        SessionFixtures.any,
      );
      callMock.mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (deleteSession as Mock<typeof deleteSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await callWithSessionToken(callMock);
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
