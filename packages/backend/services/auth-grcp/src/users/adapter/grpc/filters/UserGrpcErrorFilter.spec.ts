import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import {
  AccessForbiddenError,
  AccessTokenInvalidError,
  AccessTokenStoreUnavailableError,
  AuthenticationFailedError,
  EmailAlreadyVerifiedError,
  EmailNotVerifiedError,
  InvalidUserIdsError,
  EmailVerificationTokenInvalidError,
  OAuthIdentityAlreadyUsedError,
  OAuthIssuerAlreadyLinkedError,
  OAuthKeySetRefreshStoreUnavailableError,
  OAuthNonceStoreUnavailableError,
  OAuthProviderError,
  PasswordResetTokenInvalidError,
  SelfServiceAttemptStoreUnavailableError,
  TooManyAttemptsError,
  UserEmailAlreadyUsedError,
  UserFindQueryInvalidError,
  UserInvalidError,
  UserNotFoundError,
} from '@pimiento/backend-auth-application';
import { UserErrorReason } from '@pimiento/backend-auth-user-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';

import { UserGrpcErrorFilter } from './UserGrpcErrorFilter.js';

const USER_ERROR_DOMAIN: string = 'auth.user.v1';

describe(UserGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let userGrpcErrorFilter: UserGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    userGrpcErrorFilter = new UserGrpcErrorFilter(
      loggerMock as unknown as Logger,
    );
  });

  describe('.catch', () => {
    describe.each<
      [
        string,
        Error,
        Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        string,
        UserErrorReason,
      ]
    >([
      [
        'a UserInvalidError',
        new UserInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid user',
        UserErrorReason.INVALID_USER,
      ],
      [
        'a UserFindQueryInvalidError',
        new UserFindQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid user query',
        UserErrorReason.INVALID_USER_QUERY,
      ],
      [
        'an InvalidUserIdsError',
        new InvalidUserIdsError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid user ids',
        UserErrorReason.INVALID_USER_IDS,
      ],
      [
        'a UserNotFoundError',
        new UserNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'user not found',
        UserErrorReason.USER_NOT_FOUND,
      ],
      [
        'a UserEmailAlreadyUsedError',
        new UserEmailAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'email already used',
        UserErrorReason.USER_EMAIL_ALREADY_USED,
      ],
      [
        'an OAuthIdentityAlreadyUsedError',
        new OAuthIdentityAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'oauth identity already used',
        UserErrorReason.OAUTH_IDENTITY_ALREADY_USED,
      ],
      [
        'an OAuthIssuerAlreadyLinkedError',
        new OAuthIssuerAlreadyLinkedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'oauth issuer already linked',
        UserErrorReason.OAUTH_ISSUER_ALREADY_LINKED,
      ],
      [
        'an AuthenticationFailedError',
        new AuthenticationFailedError(),
        GrpcStatusCode.UNAUTHENTICATED,
        'authentication failed',
        UserErrorReason.AUTHENTICATION_FAILED,
      ],
      [
        'an OAuthProviderError',
        new OAuthProviderError('"exp" claim timestamp check failed'),
        GrpcStatusCode.UNAUTHENTICATED,
        'invalid id token',
        UserErrorReason.INVALID_ID_TOKEN,
      ],
      [
        'an EmailNotVerifiedError',
        new EmailNotVerifiedError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'email not verified',
        UserErrorReason.EMAIL_NOT_VERIFIED,
      ],
      [
        'an EmailAlreadyVerifiedError',
        new EmailAlreadyVerifiedError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'email already verified',
        UserErrorReason.EMAIL_ALREADY_VERIFIED,
      ],
      [
        'an EmailVerificationTokenInvalidError',
        new EmailVerificationTokenInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid email verification token',
        UserErrorReason.INVALID_EMAIL_VERIFICATION_TOKEN,
      ],
      [
        'a PasswordResetTokenInvalidError',
        new PasswordResetTokenInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid password reset token',
        UserErrorReason.INVALID_PASSWORD_RESET_TOKEN,
      ],
      [
        'an AccessTokenInvalidError',
        new AccessTokenInvalidError(),
        GrpcStatusCode.UNAUTHENTICATED,
        'invalid access token',
        UserErrorReason.INVALID_ACCESS_TOKEN,
      ],
      [
        'an AccessForbiddenError',
        new AccessForbiddenError(),
        GrpcStatusCode.PERMISSION_DENIED,
        'access forbidden',
        UserErrorReason.ACCESS_FORBIDDEN,
      ],
      [
        'an AccessTokenStoreUnavailableError',
        new AccessTokenStoreUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'access token store unavailable',
        UserErrorReason.ACCESS_TOKEN_STORE_UNAVAILABLE,
      ],
      [
        'a SelfServiceAttemptStoreUnavailableError',
        new SelfServiceAttemptStoreUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'attempt store unavailable',
        UserErrorReason.ATTEMPT_STORE_UNAVAILABLE,
      ],
      [
        'an OAuthNonceStoreUnavailableError',
        new OAuthNonceStoreUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'oauth nonce store unavailable',
        UserErrorReason.OAUTH_NONCE_STORE_UNAVAILABLE,
      ],
      [
        'an OAuthKeySetRefreshStoreUnavailableError',
        new OAuthKeySetRefreshStoreUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'oauth key set refresh store unavailable',
        UserErrorReason.OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: UserErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              userGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });

          it('should throw a gRPC error with the user error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: USER_ERROR_DOMAIN,
                reason: expectedReason,
              }),
            });
          });
        });
      },
    );

    describe('having a TooManyAttemptsError', () => {
      let errorFixture: TooManyAttemptsError;

      beforeAll(() => {
        errorFixture = new TooManyAttemptsError(42);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            userGrpcErrorFilter.catch(errorFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not log', () => {
          expect(loggerMock.error).not.toHaveBeenCalled();
        });

        it('should throw a gRPC error with the retry delay', () => {
          expect(result).toBeInstanceOf(GrpcError);
          expect(result).toMatchObject({
            code: GrpcStatusCode.RESOURCE_EXHAUSTED,
            details: 'too many attempts',
            metadata: buildGrpcErrorMetadata(
              GrpcStatusCode.RESOURCE_EXHAUSTED,
              'too many attempts',
              {
                domain: USER_ERROR_DOMAIN,
                reason: UserErrorReason.TOO_MANY_ATTEMPTS,
                retryAfterSeconds: 42,
              },
            ),
          });
        });
      });
    });

    describe.each<[string, unknown, string]>([
      [
        'an unexpected Error',
        Object.assign(new Error('boom'), { stack: 'Error: boom\n    at x' }),
        'Unexpected failure: Error: boom\n    at x',
      ],
      ['a thrown string', 'boom', 'Unexpected failure: boom'],
    ])(
      'having %s',
      (_: string, errorFixture: unknown, expectedLogMessage: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              userGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should log the cause', () => {
            expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
              expectedLogMessage,
            );
          });

          it('should throw an internal gRPC error without the cause details', () => {
            expect(result).toBeInstanceOf(InternalGrpcError);
            expect(result).toMatchObject({
              details: 'internal error',
              metadata: undefined,
            });
          });
        });
      },
    );
  });
});
