import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

const INVALID_SMTP_URL_MESSAGE: string =
  'PIMIENTO_MAIL_SMTP_URL is invalid: expected an smtp or smtps URL with a host and no query or fragment';
const INVALID_FROM_ADDRESS_MESSAGE: string =
  'PIMIENTO_MAIL_FROM_ADDRESS is invalid: expected a single valid email address';
const INVALID_FROM_NAME_MESSAGE: string =
  'PIMIENTO_MAIL_FROM_NAME is invalid: expected 1 through 255 code points without control characters';

function buildProcessEnvironment(environment: Environment): ProcessEnvironment {
  return {
    PIMIENTO_MAIL_FROM_ADDRESS: environment.fromAddress,
    PIMIENTO_MAIL_FROM_NAME: environment.fromName,
    PIMIENTO_MAIL_SMTP_URL: environment.smtpUrl,
  };
}

const VALID_PROCESS_ENVIRONMENT: ProcessEnvironment = buildProcessEnvironment(
  EnvironmentFixtures.any,
);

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
    describe.each<[string, Environment]>([
      ['a valid process environment', EnvironmentFixtures.any],
      [
        'an smtps URL with credentials',
        {
          ...EnvironmentFixtures.any,
          smtpUrl: 'smtps://user:secret@mail.example.com:465',
        },
      ],
      [
        'an smtp URL with an internationalized host',
        {
          ...EnvironmentFixtures.any,
          smtpUrl: 'smtp://correo.bücher.de:587',
        },
      ],
      [
        'an smtp URL with an IPv6 host',
        {
          ...EnvironmentFixtures.any,
          smtpUrl: 'smtp://[::1]:1025',
        },
      ],
      [
        'an internationalized sender address',
        EnvironmentFixtures.withInternationalizedFromAddress,
      ],
    ])('having %s', (_: string, environmentFixture: Environment) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            buildProcessEnvironment(environmentFixture),
          );
        });

        it('should return an Environment', () => {
          expect(result).toStrictEqual(environmentFixture);
        });
      });
    });

    describe.each<[string, Partial<ProcessEnvironment>, string]>([
      [
        'no SMTP URL',
        { PIMIENTO_MAIL_SMTP_URL: undefined },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an SMTP URL that does not parse',
        { PIMIENTO_MAIL_SMTP_URL: 'not a url' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an https URL',
        { PIMIENTO_MAIL_SMTP_URL: 'https://mail.example.com' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL with no host',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp:///mail' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL that selects the JSON transport',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025?jsonTransport=true' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL that overrides a timeout',
        {
          PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025?socketTimeout=0',
        },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL with a fragment',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025#pool' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL with a malformed percent-encoded host',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp://user:secret@exa%zzmple.com' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL with a percent-encoded slash in the host',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp://user:secret@exa%2Fmple.com' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'an smtp URL with a percent-encoded null in the host',
        { PIMIENTO_MAIL_SMTP_URL: 'smtp://user:secret@exa%00mple.com' },
        INVALID_SMTP_URL_MESSAGE,
      ],
      [
        'no sender address',
        { PIMIENTO_MAIL_FROM_ADDRESS: undefined },
        INVALID_FROM_ADDRESS_MESSAGE,
      ],
      [
        'a sender address with no domain',
        { PIMIENTO_MAIL_FROM_ADDRESS: 'no-reply' },
        INVALID_FROM_ADDRESS_MESSAGE,
      ],
      [
        'a sender address the system cannot carry',
        { PIMIENTO_MAIL_FROM_ADDRESS: '"a<b"@pimiento.test' },
        INVALID_FROM_ADDRESS_MESSAGE,
      ],
      [
        'no sender name',
        { PIMIENTO_MAIL_FROM_NAME: undefined },
        INVALID_FROM_NAME_MESSAGE,
      ],
      [
        'an empty sender name',
        { PIMIENTO_MAIL_FROM_NAME: '' },
        INVALID_FROM_NAME_MESSAGE,
      ],
      [
        'a sender name with a line feed',
        { PIMIENTO_MAIL_FROM_NAME: 'Pimiento\nBcc: bob@example.com' },
        INVALID_FROM_NAME_MESSAGE,
      ],
    ])(
      'having %s',
      (
        _: string,
        processEnvironmentOverride: Partial<ProcessEnvironment>,
        expectedMessage: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              environmentFromProcessEnvironmentBuilder.build({
                ...VALID_PROCESS_ENVIRONMENT,
                ...processEnvironmentOverride,
              }),
            );
          });

          it('should throw an EnvironmentInvalidError', () => {
            expect(result).toBeInstanceOf(EnvironmentInvalidError);
          });

          it('should name the variable', () => {
            expect((result as EnvironmentInvalidError).message).toBe(
              expectedMessage,
            );
          });

          it('should not keep a cause', () => {
            expect((result as EnvironmentInvalidError).cause).toBeUndefined();
          });
        });
      },
    );

    describe('having an smtp URL with credentials and no host', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build({
              ...VALID_PROCESS_ENVIRONMENT,
              PIMIENTO_MAIL_SMTP_URL: 'smtp://user:secret@',
            }),
          );
        });

        it('should throw a message with neither the user nor the password', () => {
          expect((result as EnvironmentInvalidError).message).not.toMatch(
            /user|secret/,
          );
        });
      });
    });
  });
});
