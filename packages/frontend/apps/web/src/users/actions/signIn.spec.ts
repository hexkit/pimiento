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
vitest.mock(import('../../carts/server/settlePendingCartItems.ts'), () => ({
  settlePendingCartItems: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionCookie.ts'), () => ({
  writeSessionCookie: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/sessionRedisStore.ts'), () => ({
  createSession: vitest.fn(),
}));
vitest.mock(import('../server/signInWithPassword.ts'), () => ({
  signInWithPassword: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { settlePendingCartItems } from '../../carts/server/settlePendingCartItems.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import { writeSessionCookie } from '../../sessions/server/sessionCookie.ts';
import { createSession } from '../../sessions/server/sessionRedisStore.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { type SignInState } from '../models/SignInState.ts';
import { signInWithPassword } from '../server/signInWithPassword.ts';
import { signIn } from './signIn.ts';

const PREVIOUS_STATE_FIXTURE: SignInState = {
  email: '',
  failureCode: undefined,
};

function buildCredentialsFormData(returnPath?: string): FormData {
  const formData: FormData = new FormData();

  if (returnPath !== undefined) {
    formData.set('next', returnPath);
  }

  formData.set('email', UserFixtures.anyPasswordCredentials.email);
  formData.set('password', UserFixtures.anyPasswordCredentials.password);

  return formData;
}

describe(signIn, () => {
  describe('when called, and signInWithPassword() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        signInWithPassword as Mock<typeof signInWithPassword>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeEmailNotVerified);

      result = await signIn(PREVIOUS_STATE_FIXTURE, buildCredentialsFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call signInWithPassword()', () => {
      expect(signInWithPassword).toHaveBeenCalledExactlyOnceWith(
        UserFixtures.anyPasswordCredentials,
      );
    });

    it('should not call createSession()', () => {
      expect(createSession).not.toHaveBeenCalled();
    });

    it('should return a SignInState with the failure', () => {
      const expected: SignInState = {
        email: UserFixtures.anyPasswordCredentials.email,
        failureCode: 'email-not-verified',
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and signInWithPassword() resolves an authentication', () => {
    beforeAll(async () => {
      (
        signInWithPassword as Mock<typeof signInWithPassword>
      ).mockResolvedValueOnce({ isSuccess: true, value: SessionFixtures.any });
      (createSession as Mock<typeof createSession>).mockResolvedValueOnce(
        SessionFixtures.anySessionId,
      );

      await signIn(PREVIOUS_STATE_FIXTURE, buildCredentialsFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createSession() with the authentication', () => {
      expect(createSession).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any,
      );
    });

    it('should call writeSessionCookie() with the token expiry', () => {
      expect(writeSessionCookie).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.anySessionId,
        new Date(SessionFixtures.any.expiresAt),
      );
    });

    it('should settle the item that waits with the new token', () => {
      expect(settlePendingCartItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        undefined,
      );
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/account');
    });
  });

  describe.each<[string, string | undefined, string | undefined, string]>([
    ['a path to return to', '/cart', undefined, '/cart'],
    [
      'an absolute address to return to',
      'https://example.com',
      undefined,
      '/account',
    ],
    [
      'an address without a scheme to return to',
      '//example.com',
      undefined,
      '/account',
    ],
    [
      'an address with a backslash to return to',
      '/\\example.com',
      undefined,
      '/account',
    ],
    ['an item that waits', undefined, '/cart', '/cart'],
    ['an item that waits and a path to return to', '/search', '/cart', '/cart'],
  ])(
    'having %s',
    (
      _: string,
      returnPathFixture: string | undefined,
      pendingCartItemPathFixture: string | undefined,
      expectedPath: string,
    ) => {
      describe('when called, and signInWithPassword() resolves an authentication', () => {
        beforeAll(async () => {
          (
            signInWithPassword as Mock<typeof signInWithPassword>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: SessionFixtures.any,
          });
          (createSession as Mock<typeof createSession>).mockResolvedValueOnce(
            SessionFixtures.anySessionId,
          );
          (
            settlePendingCartItems as Mock<typeof settlePendingCartItems>
          ).mockResolvedValueOnce(pendingCartItemPathFixture);

          await signIn(
            PREVIOUS_STATE_FIXTURE,
            buildCredentialsFormData(returnPathFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call redirect()', () => {
          expect(redirect).toHaveBeenCalledExactlyOnceWith(expectedPath);
        });
      });
    },
  );

  describe('when called, and createSession() throws a SessionStoreUnavailableError', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        signInWithPassword as Mock<typeof signInWithPassword>
      ).mockResolvedValueOnce({ isSuccess: true, value: SessionFixtures.any });
      (createSession as Mock<typeof createSession>).mockRejectedValueOnce(
        new SessionStoreUnavailableError(),
      );

      result = await signIn(PREVIOUS_STATE_FIXTURE, buildCredentialsFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call redirect()', () => {
      expect(redirect).not.toHaveBeenCalled();
    });

    it('should not touch the item that waits', () => {
      expect(settlePendingCartItems).not.toHaveBeenCalled();
    });

    it('should return a "service-unavailable" SignInState', () => {
      const expected: SignInState = {
        email: UserFixtures.anyPasswordCredentials.email,
        failureCode: 'service-unavailable',
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and createSession() throws another error', () => {
    let errorFixture: Error;

    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('unexpected');

      (
        signInWithPassword as Mock<typeof signInWithPassword>
      ).mockResolvedValueOnce({ isSuccess: true, value: SessionFixtures.any });
      (createSession as Mock<typeof createSession>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await signIn(PREVIOUS_STATE_FIXTURE, buildCredentialsFormData());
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
