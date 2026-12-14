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
    PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: 'http://localhost:5173/verify-email',
    PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
    PIMIENTO_AUTH_GRPC_PORT: '50053',
    PIMIENTO_AUTH_OAUTH_ISSUERS: oauthIssuers,
    PIMIENTO_AUTH_PASSWORD_RESET_URL: 'http://localhost:5173/reset-password',
    PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
  };
}

function buildEnvironment(
  processEnvironment: ProcessEnvironment,
  oauthIssuers: Environment['oauthIssuers'],
): Environment {
  return {
    databaseUrl: processEnvironment.PIMIENTO_AUTH_DATABASE_URL,
    emailVerificationUrl: 'http://localhost:5173/verify-email',
    grpcHost: processEnvironment.PIMIENTO_AUTH_GRPC_HOST,
    grpcPort: processEnvironment.PIMIENTO_AUTH_GRPC_PORT,
    oauthIssuers,
    passwordResetUrl: 'http://localhost:5173/reset-password',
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

    describe.each<[string, string]>([
      ['an https URL with a path', 'https://app.pimiento.example/verify-email'],
      ['an http URL on localhost', 'http://localhost:5173/verify-email'],
      ['an http URL on 127.0.0.1', 'http://127.0.0.1:5173/verify-email'],
    ])(
      'having a process environment with %s as the verification page',
      (_: string, emailVerificationUrlFixture: string) => {
        let processEnvironmentFixture: ProcessEnvironment;

        beforeAll(() => {
          processEnvironmentFixture = {
            ...buildProcessEnvironmentFixture(''),
            PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: emailVerificationUrlFixture,
          };
        });

        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            );
          });

          it('should return the URL as emailVerificationUrl', () => {
            expect(result).toHaveProperty(
              'emailVerificationUrl',
              emailVerificationUrlFixture,
            );
          });
        });
      },
    );

    describe.each<[string, string | undefined]>([
      ['no verification page', undefined],
      ['an empty verification page', ''],
      ['a verification page that is not a URL', 'verify-email'],
      [
        'an http verification page on another host',
        'http://app.pimiento.example/verify-email',
      ],
      [
        'a verification page with a query',
        'https://app.pimiento.example/verify-email?secret=1',
      ],
      [
        'a verification page with a fragment',
        'https://app.pimiento.example/verify-email#secret',
      ],
      [
        'a verification page with credentials',
        'https://user:secret@app.pimiento.example/verify-email',
      ],
      ['a verification page with a javascript scheme', 'javascript:alert(1)'],
    ])(
      'having a process environment with %s',
      (_: string, emailVerificationUrlFixture: string | undefined) => {
        let processEnvironmentFixture: ProcessEnvironment;

        beforeAll(() => {
          processEnvironmentFixture = {
            ...buildProcessEnvironmentFixture(''),
            PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: emailVerificationUrlFixture,
          };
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

          it('should throw an EnvironmentInvalidError naming the variable without its value', () => {
            expect(result).toStrictEqual(
              new EnvironmentInvalidError(
                'PIMIENTO_AUTH_EMAIL_VERIFICATION_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials',
              ),
            );
          });
        });
      },
    );

    describe.each<[string, string]>([
      [
        'an https URL with a path',
        'https://app.pimiento.example/reset-password',
      ],
      ['an http URL on localhost', 'http://localhost:5173/reset-password'],
      ['an http URL on 127.0.0.1', 'http://127.0.0.1:5173/reset-password'],
    ])(
      'having a process environment with %s as the reset page',
      (_: string, passwordResetUrlFixture: string) => {
        let processEnvironmentFixture: ProcessEnvironment;

        beforeAll(() => {
          processEnvironmentFixture = {
            ...buildProcessEnvironmentFixture(''),
            PIMIENTO_AUTH_PASSWORD_RESET_URL: passwordResetUrlFixture,
          };
        });

        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = environmentFromProcessEnvironmentBuilder.build(
              processEnvironmentFixture,
            );
          });

          it('should return the URL as passwordResetUrl', () => {
            expect(result).toHaveProperty(
              'passwordResetUrl',
              passwordResetUrlFixture,
            );
          });
        });
      },
    );

    describe.each<[string, string | undefined]>([
      ['no reset page', undefined],
      ['an empty reset page', ''],
      ['a reset page that is not a URL', 'reset-password'],
      [
        'an http reset page on another host',
        'http://app.pimiento.example/reset-password',
      ],
      [
        'a reset page with a query',
        'https://app.pimiento.example/reset-password?secret=1',
      ],
      [
        'a reset page with a fragment',
        'https://app.pimiento.example/reset-password#secret',
      ],
      [
        'a reset page with credentials',
        'https://user:secret@app.pimiento.example/reset-password',
      ],
      ['a reset page with a javascript scheme', 'javascript:alert(1)'],
    ])(
      'having a process environment with %s',
      (_: string, passwordResetUrlFixture: string | undefined) => {
        let processEnvironmentFixture: ProcessEnvironment;

        beforeAll(() => {
          processEnvironmentFixture = {
            ...buildProcessEnvironmentFixture(''),
            PIMIENTO_AUTH_PASSWORD_RESET_URL: passwordResetUrlFixture,
          };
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

          it('should throw an EnvironmentInvalidError naming the variable without its value', () => {
            expect(result).toStrictEqual(
              new EnvironmentInvalidError(
                'PIMIENTO_AUTH_PASSWORD_RESET_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials',
              ),
            );
          });
        });
      },
    );
  });
});
