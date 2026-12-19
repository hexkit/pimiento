import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

const INVALID_AMQP_URL_MESSAGE: string =
  'PIMIENTO_AMQP_URL is invalid: expected an amqp or amqps URL with an ASCII user and password, a host, and a virtual host';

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
    describe.each<[string, string, Environment]>([
      [
        'an amqp URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
        EnvironmentFixtures.any,
      ],
      [
        'an amqps URL with no port',
        'amqps://u:p@broker.example.com/pimiento',
        {
          url: {
            host: 'broker.example.com',
            password: 'p',
            port: 5671,
            tls: true,
            username: 'u',
            virtualHost: 'pimiento',
          },
        },
      ],
      [
        'an amqp URL with no port',
        'amqp://u:p@broker.example.com/pimiento',
        {
          url: {
            host: 'broker.example.com',
            password: 'p',
            port: 5672,
            tls: false,
            username: 'u',
            virtualHost: 'pimiento',
          },
        },
      ],
      [
        'an amqp URL with a percent-encoded user, password, and virtual host',
        'amqp://us%40er:p%2Fa%3Ass@127.0.0.1:5672/v%2Fhost',
        {
          url: {
            host: '127.0.0.1',
            password: 'p/a:ss',
            port: 5672,
            tls: false,
            username: 'us@er',
            virtualHost: 'v/host',
          },
        },
      ],
      [
        'an amqp URL with the default virtual host',
        'amqp://u:p@127.0.0.1:5672/%2F',
        {
          url: {
            host: '127.0.0.1',
            password: 'p',
            port: 5672,
            tls: false,
            username: 'u',
            virtualHost: '/',
          },
        },
      ],
      [
        'an amqp URL with a line separator in the virtual host',
        'amqp://u:p@127.0.0.1:5672/pim\u2028iento',
        {
          url: {
            host: '127.0.0.1',
            password: 'p',
            port: 5672,
            tls: false,
            username: 'u',
            virtualHost: 'pim\u2028iento',
          },
        },
      ],
      [
        'an amqp URL with an IPv6 host',
        'amqp://u:p@[::1]:5672/pimiento',
        {
          url: {
            host: '::1',
            password: 'p',
            port: 5672,
            tls: false,
            username: 'u',
            virtualHost: 'pimiento',
          },
        },
      ],
    ])(
      'having %s',
      (_: string, amqpUrl: string, expectedEnvironment: Environment) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = environmentFromProcessEnvironmentBuilder.build({
              PIMIENTO_AMQP_URL: amqpUrl,
            });
          });

          it('should return an Environment', () => {
            expect(result).toStrictEqual(expectedEnvironment);
          });
        });
      },
    );

    describe.each<[string, string | undefined]>([
      ['no AMQP URL', undefined],
      ['an AMQP URL that does not parse', 'not a url'],
      ['an http URL', 'http://u:p@127.0.0.1:5672/pimiento'],
      ['an amqp URL with no user', 'amqp://:p@127.0.0.1:5672/pimiento'],
      ['an amqp URL with no password', 'amqp://u@127.0.0.1:5672/pimiento'],
      ['an amqp URL with no host', 'amqp://u:p@/pimiento'],
      ['an amqp URL with no path', 'amqp://u:p@127.0.0.1:5672'],
      ['an amqp URL with an empty path', 'amqp://u:p@127.0.0.1:5672/'],
      ['an amqp URL with two path segments', 'amqp://u:p@127.0.0.1:5672/a/b'],
      [
        'an amqp URL whose path collapses to one segment',
        'amqp://u:p@127.0.0.1:5672/a/../pimiento',
      ],
      [
        'an amqp URL whose path starts with a dot segment',
        'amqp://u:p@127.0.0.1:5672/./pimiento',
      ],
      [
        'an amqp URL with a tab in the virtual host',
        'amqp://u:p@127.0.0.1:5672/pim\tiento',
      ],
      [
        'an amqp URL with a line feed in the virtual host',
        'amqp://u:p@127.0.0.1:5672/pim\niento',
      ],
      [
        'an amqp URL with a non-ASCII user',
        'amqp://us%C3%A9r:p@127.0.0.1:5672/pimiento',
      ],
      [
        'an amqp URL with a non-ASCII password',
        'amqp://u:p%C3%A9ss@127.0.0.1:5672/pimiento',
      ],
      ['an amqp URL with a query', 'amqp://u:p@127.0.0.1:5672/pimiento?x=1'],
      [
        'an amqp URL with an empty query',
        'amqp://u:p@127.0.0.1:5672/pimiento?',
      ],
      ['an amqp URL with a fragment', 'amqp://u:p@127.0.0.1:5672/pimiento#x'],
      [
        'an amqp URL with a malformed percent-encoded password',
        'amqp://u:p%zz@127.0.0.1:5672/pimiento',
      ],
      [
        'an amqp URL with a percent-encoded host',
        'amqp://u:p@exa%2Fmple.com:5672/pimiento',
      ],
    ])('having %s', (_: string, amqpUrl: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build({
              PIMIENTO_AMQP_URL: amqpUrl,
            }),
          );
        });

        it('should throw an EnvironmentInvalidError', () => {
          expect(EnvironmentInvalidError.is(result)).toBe(true);
        });

        it('should name the variable', () => {
          expect((result as EnvironmentInvalidError).message).toBe(
            INVALID_AMQP_URL_MESSAGE,
          );
        });

        it('should not keep a cause', () => {
          expect((result as EnvironmentInvalidError).cause).toBeUndefined();
        });
      });
    });

    describe('having an amqp URL with a password and no virtual host', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build({
              PIMIENTO_AMQP_URL: 'amqp://pimiento:secret@127.0.0.1:5672',
            }),
          );
        });

        it('should throw a message with neither the password nor the URL', () => {
          expect((result as EnvironmentInvalidError).message).not.toMatch(
            /secret|127\.0\.0\.1/,
          );
        });

        it('should not keep a cause', () => {
          expect((result as EnvironmentInvalidError).cause).toBeUndefined();
        });
      });
    });
  });
});
