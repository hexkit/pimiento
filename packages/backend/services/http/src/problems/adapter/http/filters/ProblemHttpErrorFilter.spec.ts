import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import { InversifyOpenApiValidationError } from '@inversifyjs/open-api-validation';
import {
  AccessForbiddenError,
  AccessTokenInvalidError,
  AccessTokenStoreUnavailableError,
  AuthenticationFailedError,
  EmailNotVerifiedError,
  EmailVerificationTokenInvalidError,
  PasswordResetTokenInvalidError,
  OAuthIdentityAlreadyUsedError,
  OAuthKeySetRefreshStoreUnavailableError,
  OAuthNonceStoreUnavailableError,
  OAuthProviderError,
  SelfServiceAttemptStoreUnavailableError,
  TooManyAttemptsError,
  UserEmailAlreadyUsedError,
  UserInvalidError,
} from '@pimiento/backend-auth-application';
import { type Problem } from '@pimiento/backend-http';
import {
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
  StorePersistenceUnavailableError,
} from '@pimiento/backend-store-application';
import { type Context, Hono, type HonoRequest } from 'hono';

import { ProblemHttpErrorFilter } from './ProblemHttpErrorFilter.js';

type InversifyValidationErrorKind = ConstructorParameters<
  typeof InversifyOpenApiValidationError
>[0];

const VALIDATION_FAILED_KIND: InversifyValidationErrorKind =
  'validationFailed' as unknown as InversifyValidationErrorKind;
const FAILURE_PATH: string = '/failure';
const RETRY_AFTER_SECONDS: number = 91;
const ERROR_STACK: string =
  'Error: connect ECONNREFUSED 127.0.0.1:5432\n    at TCPConnectWrap.afterConnect';

interface ProblemResponse {
  body: unknown;
  contentType: string | null;
  status: number;
}

function buildProblem(
  code: Problem['code'],
  status: number,
  title: string,
): Problem {
  return {
    code,
    status,
    title,
    type: 'about:blank',
  };
}

async function catchError(
  problemHttpErrorFilter: ProblemHttpErrorFilter,
  error: unknown,
): Promise<Response> {
  const app: Hono = new Hono();

  app.get(FAILURE_PATH, (context: Context): Response => {
    const request: HonoRequest = context.req;

    return problemHttpErrorFilter.catch(error, request, context);
  });

  return app.request(FAILURE_PATH);
}

async function readProblemResponse(
  response: Response,
): Promise<ProblemResponse> {
  return {
    body: await response.json(),
    contentType: response.headers.get('Content-Type'),
    status: response.status,
  };
}

describe(ProblemHttpErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let problemHttpErrorFilter: ProblemHttpErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    problemHttpErrorFilter = new ProblemHttpErrorFilter(
      loggerMock as unknown as Logger,
    );
  });

  describe('.catch', () => {
    describe.each<[string, Error, Problem]>([
      [
        'an AccessForbiddenError',
        new AccessForbiddenError(),
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'an AccessTokenStoreUnavailableError',
        new AccessTokenStoreUnavailableError(),
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'an AuthenticationFailedError',
        new AuthenticationFailedError(),
        buildProblem('authentication-failed', 401, 'Unauthorized'),
      ],
      [
        'an EmailNotVerifiedError',
        new EmailNotVerifiedError(),
        buildProblem('email-not-verified', 403, 'Forbidden'),
      ],
      [
        'an EmailVerificationTokenInvalidError',
        new EmailVerificationTokenInvalidError(),
        buildProblem('invalid-verification-token', 422, 'Unprocessable Entity'),
      ],
      [
        'a PasswordResetTokenInvalidError',
        new PasswordResetTokenInvalidError(),
        buildProblem(
          'invalid-password-reset-token',
          422,
          'Unprocessable Entity',
        ),
      ],
      [
        'an InversifyOpenApiValidationError',
        new InversifyOpenApiValidationError(
          VALIDATION_FAILED_KIND,
          'must NOT have additional properties',
        ),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'an OAuthIdentityAlreadyUsedError',
        new OAuthIdentityAlreadyUsedError(),
        buildProblem('oauth-identity-already-used', 409, 'Conflict'),
      ],
      [
        'an OAuthKeySetRefreshStoreUnavailableError',
        new OAuthKeySetRefreshStoreUnavailableError(),
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'an OAuthNonceStoreUnavailableError',
        new OAuthNonceStoreUnavailableError(),
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'an OAuthProviderError',
        new OAuthProviderError('ID token is expired'),
        buildProblem('invalid-id-token', 401, 'Unauthorized'),
      ],
      [
        'a SelfServiceAttemptStoreUnavailableError',
        new SelfServiceAttemptStoreUnavailableError(),
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a StoreInvalidError',
        new StoreInvalidError(),
        buildProblem('invalid-store', 422, 'Unprocessable Entity'),
      ],
      [
        'a StoreNameAlreadyUsedError',
        new StoreNameAlreadyUsedError(),
        buildProblem('store-name-already-used', 409, 'Conflict'),
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        buildProblem('store-not-found', 404, 'Not Found'),
      ],
      [
        'a UserEmailAlreadyUsedError',
        new UserEmailAlreadyUsedError(),
        buildProblem('email-already-used', 409, 'Conflict'),
      ],
      [
        'a UserInvalidError',
        new UserInvalidError(),
        buildProblem('invalid-user', 422, 'Unprocessable Entity'),
      ],
    ])('having %s', (_: string, errorFixture: Error, problem: Problem) => {
      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(
            await catchError(problemHttpErrorFilter, errorFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call logger.error()', () => {
          expect(loggerMock.error).not.toHaveBeenCalled();
        });

        it('should return the problem response', () => {
          const expected: ProblemResponse = {
            body: problem,
            contentType: 'application/problem+json',
            status: problem.status,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having an AccessTokenInvalidError', () => {
      describe('when called', () => {
        let response: Response;
        let result: ProblemResponse;

        beforeAll(async () => {
          response = await catchError(
            problemHttpErrorFilter,
            new AccessTokenInvalidError(),
          );
          result = await readProblemResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call logger.error()', () => {
          expect(loggerMock.error).not.toHaveBeenCalled();
        });

        it('should return an authentication-required problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem('authentication-required', 401, 'Unauthorized'),
            contentType: 'application/problem+json',
            status: 401,
          };

          expect(result).toStrictEqual(expected);
        });

        it('should return a WWW-Authenticate Bearer header', () => {
          expect(response.headers.get('WWW-Authenticate')).toBe('Bearer');
        });
      });
    });

    describe('having a TooManyAttemptsError', () => {
      let errorFixture: TooManyAttemptsError;

      beforeAll(() => {
        errorFixture = new TooManyAttemptsError(RETRY_AFTER_SECONDS);
      });

      describe('when called', () => {
        let response: Response;
        let result: ProblemResponse;

        beforeAll(async () => {
          response = await catchError(problemHttpErrorFilter, errorFixture);
          result = await readProblemResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call logger.error()', () => {
          expect(loggerMock.error).not.toHaveBeenCalled();
        });

        it('should return a too-many-attempts problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem('too-many-attempts', 429, 'Too Many Requests'),
            contentType: 'application/problem+json',
            status: 429,
          };

          expect(result).toStrictEqual(expected);
        });

        it('should return a Retry-After header', () => {
          expect(response.headers.get('Retry-After')).toBe(
            RETRY_AFTER_SECONDS.toString(),
          );
        });
      });
    });

    describe('having an unknown Error', () => {
      let errorFixture: Error;

      beforeAll(() => {
        errorFixture = new Error('connect ECONNREFUSED 127.0.0.1:5432');
        errorFixture.stack = ERROR_STACK;
      });

      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(
            await catchError(problemHttpErrorFilter, errorFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call logger.error()', () => {
          expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
            `Unexpected failure: ${ERROR_STACK}`,
          );
        });

        it('should return an internal-error problem response without the message', () => {
          const expected: ProblemResponse = {
            body: buildProblem('internal-error', 500, 'Internal Server Error'),
            contentType: 'application/problem+json',
            status: 500,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a StorePersistenceUnavailableError', () => {
      let errorFixture: StorePersistenceUnavailableError;

      beforeAll(() => {
        errorFixture = new StorePersistenceUnavailableError(
          new Error('connect ECONNREFUSED 127.0.0.1:5432'),
        );
        errorFixture.stack = ERROR_STACK;
      });

      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(
            await catchError(problemHttpErrorFilter, errorFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call logger.error()', () => {
          expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
            `Unexpected failure: ${ERROR_STACK}`,
          );
        });

        it('should return an internal-error problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem('internal-error', 500, 'Internal Server Error'),
            contentType: 'application/problem+json',
            status: 500,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having an unknown Error without stack', () => {
      let errorFixture: Error;

      beforeAll(() => {
        errorFixture = new Error('connect ECONNREFUSED 127.0.0.1:6379');

        delete errorFixture.stack;
      });

      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(
            await catchError(problemHttpErrorFilter, errorFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call logger.error()', () => {
          expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
            `Unexpected failure: ${errorFixture.message}`,
          );
        });

        it('should return an internal-error problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem('internal-error', 500, 'Internal Server Error'),
            contentType: 'application/problem+json',
            status: 500,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a thrown value that is not an Error', () => {
      let errorFixture: string;

      beforeAll(() => {
        errorFixture = 'unexpected failure value';
      });

      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(
            await catchError(problemHttpErrorFilter, errorFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call logger.error()', () => {
          expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
            `Unexpected failure: ${errorFixture}`,
          );
        });

        it('should return an internal-error problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem('internal-error', 500, 'Internal Server Error'),
            contentType: 'application/problem+json',
            status: 500,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });
  });
});
