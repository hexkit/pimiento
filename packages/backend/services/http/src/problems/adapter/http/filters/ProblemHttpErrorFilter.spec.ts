import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ServiceError } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { InversifyOpenApiValidationError } from '@inversifyjs/open-api-validation';
import { type Problem } from '@pimiento/backend-http';
import { type Context, Hono, type HonoRequest } from 'hono';

import { ProblemError } from '../../../application/models/ProblemError.js';
import { GrpcServiceErrorFixtures } from '../../grpc/fixtures/GrpcServiceErrorFixtures.js';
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
    contentType: response.headers.get('content-type'),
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
        'an InversifyOpenApiValidationError',
        new InversifyOpenApiValidationError(
          VALIDATION_FAILED_KIND,
          'must NOT have additional properties',
        ),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a user-not-found ProblemError',
        new ProblemError('user-not-found'),
        buildProblem('user-not-found', 404, 'Not Found'),
      ],
      [
        'a cannot-delete-current-user ProblemError',
        new ProblemError('cannot-delete-current-user'),
        buildProblem('cannot-delete-current-user', 409, 'Conflict'),
      ],
      [
        'a gRPC ACCESS_FORBIDDEN failure',
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'a gRPC ACCESS_TOKEN_STORE_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withAccessTokenStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC ATTEMPT_STORE_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withAttemptStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC AUTHENTICATION_FAILED failure',
        GrpcServiceErrorFixtures.withAuthenticationFailed,
        buildProblem('authentication-failed', 401, 'Unauthorized'),
      ],
      [
        'a gRPC EMAIL_NOT_VERIFIED failure',
        GrpcServiceErrorFixtures.withEmailNotVerified,
        buildProblem('email-not-verified', 403, 'Forbidden'),
      ],
      [
        'a gRPC INVALID_EMAIL_VERIFICATION_TOKEN failure',
        GrpcServiceErrorFixtures.withInvalidEmailVerificationToken,
        buildProblem('invalid-verification-token', 422, 'Unprocessable Entity'),
      ],
      [
        'a gRPC INVALID_ID_TOKEN failure',
        GrpcServiceErrorFixtures.withInvalidIdToken,
        buildProblem('invalid-id-token', 401, 'Unauthorized'),
      ],
      [
        'a gRPC INVALID_PASSWORD_RESET_TOKEN failure',
        GrpcServiceErrorFixtures.withInvalidPasswordResetToken,
        buildProblem(
          'invalid-password-reset-token',
          422,
          'Unprocessable Entity',
        ),
      ],
      [
        'a gRPC INVALID_STORE failure',
        GrpcServiceErrorFixtures.withInvalidStore,
        buildProblem('invalid-store', 422, 'Unprocessable Entity'),
      ],
      [
        'a gRPC INVALID_USER failure',
        GrpcServiceErrorFixtures.withInvalidUser,
        buildProblem('invalid-user', 422, 'Unprocessable Entity'),
      ],
      [
        'a gRPC OAUTH_IDENTITY_ALREADY_USED failure',
        GrpcServiceErrorFixtures.withOAuthIdentityAlreadyUsed,
        buildProblem('oauth-identity-already-used', 409, 'Conflict'),
      ],
      [
        'a gRPC OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withOAuthKeySetRefreshStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC OAUTH_NONCE_STORE_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withOAuthNonceStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC STORE_DATABASE_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withStoreDatabaseUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC STORE_NAME_ALREADY_USED failure',
        GrpcServiceErrorFixtures.withStoreNameAlreadyUsed,
        buildProblem('store-name-already-used', 409, 'Conflict'),
      ],
      [
        'a gRPC STORE_NOT_FOUND failure',
        GrpcServiceErrorFixtures.withStoreNotFound,
        buildProblem('store-not-found', 404, 'Not Found'),
      ],
      [
        'a gRPC store USER_NOT_FOUND failure',
        GrpcServiceErrorFixtures.withStoreUserNotFound,
        buildProblem('user-not-found', 404, 'Not Found'),
      ],
      [
        'a gRPC USER_DIRECTORY_UNAVAILABLE failure',
        GrpcServiceErrorFixtures.withStoreUserDirectoryUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC USER_EMAIL_ALREADY_USED failure',
        GrpcServiceErrorFixtures.withUserEmailAlreadyUsed,
        buildProblem('email-already-used', 409, 'Conflict'),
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

    describe('having a gRPC failure with a retry delay', () => {
      describe('when called', () => {
        let response: Response;
        let result: ProblemResponse;

        beforeAll(async () => {
          response = await catchError(
            problemHttpErrorFilter,
            GrpcServiceErrorFixtures.withStoreDatabaseUnavailableAndRetryDelay,
          );
          result = await readProblemResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call logger.error()', () => {
          expect(loggerMock.error).not.toHaveBeenCalled();
        });

        it('should return a service-unavailable problem response', () => {
          const expected: ProblemResponse = {
            body: buildProblem(
              'service-unavailable',
              503,
              'Service Unavailable',
            ),
            contentType: 'application/problem+json',
            status: 503,
          };

          expect(result).toStrictEqual(expected);
        });

        it('should return a Retry-After header', () => {
          expect(response.headers.get('retry-after')).toBe('30');
        });
      });
    });

    describe('having a gRPC failure without a retry delay', () => {
      describe('when called', () => {
        let response: Response;

        beforeAll(async () => {
          response = await catchError(
            problemHttpErrorFilter,
            GrpcServiceErrorFixtures.withStoreDatabaseUnavailable,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not return a Retry-After header', () => {
          expect(response.headers.has('retry-after')).toBe(false);
        });
      });
    });

    describe.each<[string, ServiceError, Problem]>([
      [
        'a gRPC UNAVAILABLE failure without a reason',
        GrpcServiceErrorFixtures.withUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC DEADLINE_EXCEEDED failure',
        GrpcServiceErrorFixtures.withDeadlineExceeded,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a gRPC INTERNAL failure without a reason',
        GrpcServiceErrorFixtures.withInternal,
        buildProblem('internal-error', 500, 'Internal Server Error'),
      ],
      [
        'a gRPC failure with an unknown store reason',
        GrpcServiceErrorFixtures.withUnknownStoreReason,
        buildProblem('internal-error', 500, 'Internal Server Error'),
      ],
      [
        'a gRPC failure with an unknown domain',
        GrpcServiceErrorFixtures.withUnknownDomain,
        buildProblem('internal-error', 500, 'Internal Server Error'),
      ],
      [
        'a gRPC failure with a reason no HTTP operation causes',
        GrpcServiceErrorFixtures.withUserNotFound,
        buildProblem('internal-error', 500, 'Internal Server Error'),
      ],
    ])(
      'having %s',
      (_: string, errorFixture: ServiceError, problem: Problem) => {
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
              `Unexpected failure: ${errorFixture.stack as string}`,
            );
          });

          it('should return the problem response without the gRPC details', () => {
            const expected: ProblemResponse = {
              body: problem,
              contentType: 'application/problem+json',
              status: problem.status,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('having a gRPC INVALID_ACCESS_TOKEN failure', () => {
      describe('when called', () => {
        let response: Response;
        let result: ProblemResponse;

        beforeAll(async () => {
          response = await catchError(
            problemHttpErrorFilter,
            GrpcServiceErrorFixtures.withInvalidAccessToken,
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
          expect(response.headers.get('www-authenticate')).toBe('Bearer');
        });
      });
    });

    describe('having a gRPC TOO_MANY_ATTEMPTS failure with a retry delay', () => {
      let errorFixture: ServiceError;

      beforeAll(() => {
        errorFixture = GrpcServiceErrorFixtures.withTooManyAttempts;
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
          expect(response.headers.get('retry-after')).toBe(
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
