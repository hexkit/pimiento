import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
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
import {
  userErrorDomain,
  UserErrorReason,
} from '@pimiento/backend-auth-user-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedGrpcFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  reason: UserErrorReason;
}

interface ReasonedGrpcFailureByError extends ReasonedGrpcFailure {
  errorType: { is(value: unknown): boolean };
}

const TOO_MANY_ATTEMPTS_FAILURE: ReasonedGrpcFailure = {
  code: GrpcStatusCode.RESOURCE_EXHAUSTED,
  details: 'too many attempts',
  reason: UserErrorReason.TOO_MANY_ATTEMPTS,
};

const REASONED_GRPC_FAILURES: readonly ReasonedGrpcFailureByError[] = [
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid user',
    errorType: UserInvalidError,
    reason: UserErrorReason.INVALID_USER,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid user query',
    errorType: UserFindQueryInvalidError,
    reason: UserErrorReason.INVALID_USER_QUERY,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid user ids',
    errorType: InvalidUserIdsError,
    reason: UserErrorReason.INVALID_USER_IDS,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'user not found',
    errorType: UserNotFoundError,
    reason: UserErrorReason.USER_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'email already used',
    errorType: UserEmailAlreadyUsedError,
    reason: UserErrorReason.USER_EMAIL_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'oauth identity already used',
    errorType: OAuthIdentityAlreadyUsedError,
    reason: UserErrorReason.OAUTH_IDENTITY_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'oauth issuer already linked',
    errorType: OAuthIssuerAlreadyLinkedError,
    reason: UserErrorReason.OAUTH_ISSUER_ALREADY_LINKED,
  },
  {
    code: GrpcStatusCode.UNAUTHENTICATED,
    details: 'authentication failed',
    errorType: AuthenticationFailedError,
    reason: UserErrorReason.AUTHENTICATION_FAILED,
  },
  {
    code: GrpcStatusCode.UNAUTHENTICATED,
    details: 'invalid id token',
    errorType: OAuthProviderError,
    reason: UserErrorReason.INVALID_ID_TOKEN,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'email not verified',
    errorType: EmailNotVerifiedError,
    reason: UserErrorReason.EMAIL_NOT_VERIFIED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'email already verified',
    errorType: EmailAlreadyVerifiedError,
    reason: UserErrorReason.EMAIL_ALREADY_VERIFIED,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid email verification token',
    errorType: EmailVerificationTokenInvalidError,
    reason: UserErrorReason.INVALID_EMAIL_VERIFICATION_TOKEN,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid password reset token',
    errorType: PasswordResetTokenInvalidError,
    reason: UserErrorReason.INVALID_PASSWORD_RESET_TOKEN,
  },
  {
    code: GrpcStatusCode.UNAUTHENTICATED,
    details: 'invalid access token',
    errorType: AccessTokenInvalidError,
    reason: UserErrorReason.INVALID_ACCESS_TOKEN,
  },
  {
    code: GrpcStatusCode.PERMISSION_DENIED,
    details: 'access forbidden',
    errorType: AccessForbiddenError,
    reason: UserErrorReason.ACCESS_FORBIDDEN,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'access token store unavailable',
    errorType: AccessTokenStoreUnavailableError,
    reason: UserErrorReason.ACCESS_TOKEN_STORE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'attempt store unavailable',
    errorType: SelfServiceAttemptStoreUnavailableError,
    reason: UserErrorReason.ATTEMPT_STORE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'oauth nonce store unavailable',
    errorType: OAuthNonceStoreUnavailableError,
    reason: UserErrorReason.OAUTH_NONCE_STORE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'oauth key set refresh store unavailable',
    errorType: OAuthKeySetRefreshStoreUnavailableError,
    reason: UserErrorReason.OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE,
  },
];

@CatchError()
export class UserGrpcErrorFilter implements ErrorFilter {
  readonly #logger: Logger;

  constructor(
    @inject(loggerServiceIdentifier)
    logger: Logger,
  ) {
    this.#logger = logger;
  }

  public catch(error: unknown): never {
    throw this.#toGrpcError(error);
  }

  #buildReasonedGrpcError(
    failure: ReasonedGrpcFailure,
    retryAfterSeconds?: number,
  ): GrpcError {
    return new GrpcError(
      failure.code,
      failure.details,
      undefined,
      buildGrpcErrorMetadata(failure.code, failure.details, {
        domain: userErrorDomain,
        reason: failure.reason,
        retryAfterSeconds,
      }),
    );
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    if (TooManyAttemptsError.is(error)) {
      return this.#buildReasonedGrpcError(
        TOO_MANY_ATTEMPTS_FAILURE,
        error.retryAfterSeconds,
      );
    }

    const failure: ReasonedGrpcFailureByError | undefined =
      REASONED_GRPC_FAILURES.find(
        (candidate: ReasonedGrpcFailureByError): boolean =>
          candidate.errorType.is(error),
      );

    if (failure !== undefined) {
      return this.#buildReasonedGrpcError(failure);
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
