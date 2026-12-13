import { beforeAll, describe, expect, it } from 'vitest';

import { type Environment } from '../models/Environment.js';
import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

function buildProcessEnvironmentFixture(
  oauthIssuers: string,
): ProcessEnvironment {
  return {
    PIMIENTO_AUTH_DATABASE_URL: 'postgres://localhost:5432/auth',
    PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
    PIMIENTO_AUTH_GRPC_PORT: '50053',
    PIMIENTO_AUTH_OAUTH_ISSUERS: oauthIssuers,
    PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
  };
}

function buildEnvironment(
  processEnvironment: ProcessEnvironment,
  oauthIssuers: Environment['oauthIssuers'],
): Environment {
  return {
    databaseUrl: processEnvironment.PIMIENTO_AUTH_DATABASE_URL,
    grpcHost: processEnvironment.PIMIENTO_AUTH_GRPC_HOST,
    grpcPort: processEnvironment.PIMIENTO_AUTH_GRPC_PORT,
    oauthIssuers,
    redisUrl: processEnvironment.PIMIENTO_AUTH_REDIS_URL,
  };
}

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(EnvironmentFromProcessEnvironmentBuilder, () => {
  let environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    environmentFromProcessEnvironmentBuilder =
      new EnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a process environment with one issuer entry', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com|our-client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [
              {
                clientId: 'our-client',
                issuer: 'https://accounts.google.com',
              },
            ],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with an issuer entry with surrounding spaces', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          '  https://accounts.google.com | our-client  ',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment with trimmed issuer and client id', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [
              {
                clientId: 'our-client',
                issuer: 'https://accounts.google.com',
              },
            ],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with a trailing comma', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com|our-client,',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment with one issuer', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [
              {
                clientId: 'our-client',
                issuer: 'https://accounts.google.com',
              },
            ],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with an empty issuers variable', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture('');
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment with no issuer', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with an issuer with uppercase letters', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://Accounts.Google.com|our-client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment with the issuer case kept', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [
              {
                clientId: 'our-client',
                issuer: 'https://Accounts.Google.com',
              },
            ],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with a client id containing "|"', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com|our|client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            processEnvironmentFixture,
          );
        });

        it('should return an Environment with the client id after the first "|"', () => {
          const expected: Environment = buildEnvironment(
            processEnvironmentFixture,
            [
              {
                clientId: 'our|client',
                issuer: 'https://accounts.google.com',
              },
            ],
          );

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with an issuer entry with no "|"', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            ),
          );
        });

        it('should throw an EnvironmentInvalidError', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: expected "issuer|clientId"',
            ),
          );
        });
      });
    });

    describe('having a process environment with an issuer entry with an empty client id', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com|',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            ),
          );
        });

        it('should throw an EnvironmentInvalidError', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: the client id is empty',
            ),
          );
        });
      });
    });

    describe('having a process environment with an http issuer', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'http://accounts.google.com|client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            ),
          );
        });

        it('should throw an EnvironmentInvalidError', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: the issuer is not an https URL with a host and without user, password, query, or fragment',
            ),
          );
        });
      });
    });

    describe('having a process environment with an issuer with a query', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com?tenant=1|client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            ),
          );
        });

        it('should throw an EnvironmentInvalidError', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: the issuer is not an https URL with a host and without user, password, query, or fragment',
            ),
          );
        });
      });
    });

    describe('having a process environment with a repeated issuer', () => {
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = buildProcessEnvironmentFixture(
          'https://accounts.google.com|our-client,https://accounts.google.com|other-client',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            ),
          );
        });

        it('should throw an EnvironmentInvalidError naming position 2', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_AUTH_OAUTH_ISSUERS entry 2 is invalid: the issuer repeats entry 1',
            ),
          );
        });
      });
    });
  });
});
