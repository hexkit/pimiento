import { CatchError } from '@inversifyjs/http-core';
import { type HonoErrorFilter } from '@inversifyjs/http-hono';
import { type Logger } from '@inversifyjs/logger';
import { InversifyOpenApiValidationError } from '@inversifyjs/open-api-validation';
import {
  AccessForbiddenError,
  AccessTokenInvalidError,
  AccessTokenStoreUnavailableError,
  AuthenticationFailedError,
  EmailNotVerifiedError,
  EmailVerificationTokenInvalidError,
  OAuthIdentityAlreadyUsedError,
  OAuthKeySetRefreshStoreUnavailableError,
  OAuthNonceStoreUnavailableError,
  OAuthProviderError,
  PasswordResetTokenInvalidError,
  SelfServiceAttemptStoreUnavailableError,
  TooManyAttemptsError,
  UserEmailAlreadyUsedError,
  UserInvalidError,
} from '@pimiento/backend-auth-application';
import { type ProblemCode } from '@pimiento/backend-http';
import {
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
} from '@pimiento/backend-store-application';
import { type Context, type HonoRequest } from 'hono';
import { inject, type Newable } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { buildProblemResponse } from '../../hono/calculations/buildProblemResponse.js';

const BEARER_AUTHENTICATION_SCHEME: string = 'Bearer';
const RETRY_AFTER_HEADER: string = 'Retry-After';
const WWW_AUTHENTICATE_HEADER: string = 'WWW-Authenticate';

const PROBLEM_CODE_BY_ERROR_TYPE: ReadonlyMap<
  Newable<Error>,
  ProblemCode
> = new Map<Newable<Error>, ProblemCode>([
  [AccessForbiddenError, 'forbidden'],
  [AccessTokenStoreUnavailableError, 'service-unavailable'],
  [AuthenticationFailedError, 'authentication-failed'],
  [EmailNotVerifiedError, 'email-not-verified'],
  [EmailVerificationTokenInvalidError, 'invalid-verification-token'],
  [InversifyOpenApiValidationError, 'invalid-request'],
  [OAuthIdentityAlreadyUsedError, 'oauth-identity-already-used'],
  [OAuthKeySetRefreshStoreUnavailableError, 'service-unavailable'],
  [OAuthNonceStoreUnavailableError, 'service-unavailable'],
  [OAuthProviderError, 'invalid-id-token'],
  [PasswordResetTokenInvalidError, 'invalid-password-reset-token'],
  [SelfServiceAttemptStoreUnavailableError, 'service-unavailable'],
  [StoreInvalidError, 'invalid-store'],
  [StoreNameAlreadyUsedError, 'store-name-already-used'],
  [StoreNotFoundError, 'store-not-found'],
  [UserEmailAlreadyUsedError, 'email-already-used'],
  [UserInvalidError, 'invalid-user'],
]);

@CatchError()
export class ProblemHttpErrorFilter implements HonoErrorFilter {
  constructor(
    @inject(loggerServiceIdentifier)
    private readonly logger: Logger,
  ) {}

  public catch(
    error: unknown,
    _request: HonoRequest,
    context: Context,
  ): Response {
    if (error instanceof TooManyAttemptsError) {
      return buildProblemResponse(context, 'too-many-attempts', {
        [RETRY_AFTER_HEADER]: error.retryAfterSeconds.toString(),
      });
    }

    if (error instanceof AccessTokenInvalidError) {
      return buildProblemResponse(context, 'authentication-required', {
        [WWW_AUTHENTICATE_HEADER]: BEARER_AUTHENTICATION_SCHEME,
      });
    }

    const code: ProblemCode | undefined = this.#findProblemCode(error);

    if (code === undefined) {
      this.logger.error(`Unexpected failure: ${this.#describe(error)}`);

      return buildProblemResponse(context, 'internal-error');
    }

    return buildProblemResponse(context, code);
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #findProblemCode(error: unknown): ProblemCode | undefined {
    for (const [errorType, code] of PROBLEM_CODE_BY_ERROR_TYPE) {
      if (error instanceof errorType) {
        return code;
      }
    }

    return undefined;
  }
}
