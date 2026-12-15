import { beforeAll, describe, expect, it } from 'vitest';

import { WebEnvironmentFixtures } from '../fixtures/WebEnvironmentFixtures.ts';
import { type WebEnvironment } from '../models/WebEnvironment.ts';
import { WebEnvironmentInvalidError } from '../models/WebEnvironmentInvalidError.ts';
import {
  buildWebEnvironment,
  type WebProcessEnvironment,
} from './buildWebEnvironment.ts';

const URL_PROCESS_ENVIRONMENT: WebProcessEnvironment = {
  PIMIENTO_WEB_HTTP_API_URL: 'http://127.0.0.1:20021',
  PIMIENTO_WEB_PUBLIC_HTTP_API_URL: 'https://api.pimiento.test',
  PIMIENTO_WEB_REDIS_URL: 'redis://localhost:6379',
};
const FORWARDING_SECRET: string = 'storefront-forwarding-secret-0123456789';

describe(buildWebEnvironment, () => {
  describe('having a process environment with every URL', () => {
    let processEnvironmentFixture: WebProcessEnvironment;

    beforeAll(() => {
      processEnvironmentFixture = {
        PIMIENTO_WEB_HTTP_API_URL: 'http://127.0.0.1:20021/',
        PIMIENTO_WEB_PUBLIC_HTTP_API_URL: 'https://api.pimiento.test',
        PIMIENTO_WEB_REDIS_URL: 'redis://localhost:6379',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildWebEnvironment(processEnvironmentFixture);
      });

      it('should return a WebEnvironment without trailing slashes', () => {
        const expected: WebEnvironment = {
          httpApiForwarding: undefined,
          httpApiUrl: 'http://127.0.0.1:20021',
          publicHttpApiUrl: 'https://api.pimiento.test',
          redisUrl: 'redis://localhost:6379',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a process environment without PIMIENTO_WEB_REDIS_URL', () => {
    let processEnvironmentFixture: WebProcessEnvironment;

    beforeAll(() => {
      processEnvironmentFixture = {
        PIMIENTO_WEB_HTTP_API_URL: 'http://127.0.0.1:20021',
        PIMIENTO_WEB_PUBLIC_HTTP_API_URL: 'https://api.pimiento.test',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildWebEnvironment(processEnvironmentFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw a WebEnvironmentInvalidError', () => {
        expect(result).toBeInstanceOf(WebEnvironmentInvalidError);
        expect(result).toHaveProperty(
          'message',
          'PIMIENTO_WEB_REDIS_URL must be an absolute URL',
        );
      });
    });
  });

  describe('having a process environment with a relative PIMIENTO_WEB_HTTP_API_URL', () => {
    let processEnvironmentFixture: WebProcessEnvironment;

    beforeAll(() => {
      processEnvironmentFixture = {
        PIMIENTO_WEB_HTTP_API_URL: '/api',
        PIMIENTO_WEB_PUBLIC_HTTP_API_URL: 'https://api.pimiento.test',
        PIMIENTO_WEB_REDIS_URL: 'redis://localhost:6379',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildWebEnvironment(processEnvironmentFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw a WebEnvironmentInvalidError', () => {
        expect(result).toBeInstanceOf(WebEnvironmentInvalidError);
        expect(result).toHaveProperty(
          'message',
          'PIMIENTO_WEB_HTTP_API_URL must be an absolute URL',
        );
      });
    });
  });

  describe('having a forwarding secret and two trusted proxy hops', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildWebEnvironment({
          ...URL_PROCESS_ENVIRONMENT,
          PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET: FORWARDING_SECRET,
          PIMIENTO_WEB_TRUST_PROXY_HOPS: '2',
        });
      });

      it('should return a WebEnvironment with HTTP API forwarding', () => {
        const expected: WebEnvironment = {
          ...WebEnvironmentFixtures.any,
          httpApiForwarding: {
            secret: FORWARDING_SECRET,
            trustProxyHops: 2,
          },
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having empty forwarding variables', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildWebEnvironment({
          ...URL_PROCESS_ENVIRONMENT,
          PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET: '',
          PIMIENTO_WEB_TRUST_PROXY_HOPS: ' ',
        });
      });

      it('should return a WebEnvironment without HTTP API forwarding', () => {
        expect(result).toStrictEqual(WebEnvironmentFixtures.any);
      });
    });
  });

  describe.each<[string, Record<string, string>, WebEnvironmentInvalidError]>([
    [
      'trusted proxy hops without a forwarding secret',
      { PIMIENTO_WEB_TRUST_PROXY_HOPS: '1' },
      new WebEnvironmentInvalidError(
        'PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET',
        'set when PIMIENTO_WEB_TRUST_PROXY_HOPS is set',
      ),
    ],
    [
      'a forwarding secret shorter than 32 characters',
      {
        PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET: 'short-secret',
        PIMIENTO_WEB_TRUST_PROXY_HOPS: '1',
      },
      new WebEnvironmentInvalidError(
        'PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET',
        'at least 32 visible ASCII characters other than a comma',
      ),
    ],
    [
      'a forwarding secret with a comma',
      {
        PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET: `${FORWARDING_SECRET},second`,
        PIMIENTO_WEB_TRUST_PROXY_HOPS: '1',
      },
      new WebEnvironmentInvalidError(
        'PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET',
        'at least 32 visible ASCII characters other than a comma',
      ),
    ],
    ...['', '0', '11', '1.5'].map(
      (
        trustProxyHops: string,
      ): [string, Record<string, string>, WebEnvironmentInvalidError] => [
        `a forwarding secret and trusted proxy hops "${trustProxyHops}"`,
        {
          PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET: FORWARDING_SECRET,
          PIMIENTO_WEB_TRUST_PROXY_HOPS: trustProxyHops,
        },
        new WebEnvironmentInvalidError(
          'PIMIENTO_WEB_TRUST_PROXY_HOPS',
          'an integer from 1 through 10 when PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET is set',
        ),
      ],
    ),
  ])(
    'having %s',
    (
      _: string,
      forwardingVariablesFixture: Record<string, string>,
      expected: WebEnvironmentInvalidError,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            buildWebEnvironment({
              ...URL_PROCESS_ENVIRONMENT,
              ...forwardingVariablesFixture,
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw a WebEnvironmentInvalidError', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
