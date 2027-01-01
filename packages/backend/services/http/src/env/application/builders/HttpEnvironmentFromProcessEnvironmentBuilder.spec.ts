import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { HttpEnvironmentFixtures } from '../fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { type HttpProcessEnvironment } from '../models/HttpProcessEnvironment.js';
import { HttpEnvironmentFromProcessEnvironmentBuilder } from './HttpEnvironmentFromProcessEnvironmentBuilder.js';

const ANY_HTTP_ENVIRONMENT: HttpEnvironment = HttpEnvironmentFixtures.any;

const ANY_PROCESS_ENVIRONMENT: HttpProcessEnvironment = {
  PIMIENTO_HTTP_ALLOWED_ORIGINS: '',
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.authGrpcAddress,
  PIMIENTO_HTTP_CART_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.cartGrpcAddress,
  PIMIENTO_HTTP_FORWARDING_SECRETS: '',
  PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS:
    ANY_HTTP_ENVIRONMENT.fulfillmentGrpcAddress,
  PIMIENTO_HTTP_HOST: ANY_HTTP_ENVIRONMENT.host,
  PIMIENTO_HTTP_PORT: ANY_HTTP_ENVIRONMENT.port.toString(),
  PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.priceGrpcAddress,
  PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.productGrpcAddress,
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.storeGrpcAddress,
  PIMIENTO_HTTP_TAX_GRPC_ADDRESS: ANY_HTTP_ENVIRONMENT.taxGrpcAddress,
  PIMIENTO_HTTP_TRUST_PROXY_HOPS:
    ANY_HTTP_ENVIRONMENT.trustProxyHops.toString(),
};

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(HttpEnvironmentFromProcessEnvironmentBuilder, () => {
  let httpEnvironmentFromProcessEnvironmentBuilder: HttpEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    httpEnvironmentFromProcessEnvironmentBuilder =
      new HttpEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            PIMIENTO_HTTP_ALLOWED_ORIGINS: 'http://localhost:5173',
            PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: 'auth-grpc.internal:50053',
            PIMIENTO_HTTP_CART_GRPC_ADDRESS: 'cart-grpc.internal:50057',
            PIMIENTO_HTTP_FORWARDING_SECRETS: '',
            PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS:
              'fulfillment-grpc.internal:50051',
            PIMIENTO_HTTP_HOST: '127.0.0.1',
            PIMIENTO_HTTP_PORT: '20021',
            PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
            PIMIENTO_HTTP_STORE_GRPC_ADDRESS: 'store-grpc.internal:50054',
            PIMIENTO_HTTP_TAX_GRPC_ADDRESS: 'tax-grpc.internal:50056',
            PIMIENTO_HTTP_TRUST_PROXY_HOPS: '0',
          });
        });

        it('should return an HttpEnvironment', () => {
          const expected: HttpEnvironment = {
            allowedOrigins: ['http://localhost:5173'],
            authGrpcAddress: 'auth-grpc.internal:50053',
            cartGrpcAddress: 'cart-grpc.internal:50057',
            forwardingSecrets: [],
            fulfillmentGrpcAddress: 'fulfillment-grpc.internal:50051',
            host: '127.0.0.1',
            port: 20021,
            priceGrpcAddress: '127.0.0.1:50052',
            productGrpcAddress: '127.0.0.1:50055',
            storeGrpcAddress: 'store-grpc.internal:50054',
            taxGrpcAddress: 'tax-grpc.internal:50056',
            trustProxyHops: 0,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having two allowed origins with spaces and an empty entry', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            ...ANY_PROCESS_ENVIRONMENT,
            PIMIENTO_HTTP_ALLOWED_ORIGINS:
              ' https://app.example.com , ,http://127.0.0.1:3000',
          });
        });

        it('should return an HttpEnvironment', () => {
          const expected: HttpEnvironment = {
            ...ANY_HTTP_ENVIRONMENT,
            allowedOrigins: [
              'https://app.example.com',
              'http://127.0.0.1:3000',
            ],
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having no allowed origins and no trusted proxy hops', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            ...ANY_PROCESS_ENVIRONMENT,
            PIMIENTO_HTTP_ALLOWED_ORIGINS: undefined,
            PIMIENTO_HTTP_TRUST_PROXY_HOPS: undefined,
          });
        });

        it('should return an HttpEnvironment', () => {
          const expected: HttpEnvironment = {
            ...ANY_HTTP_ENVIRONMENT,
            allowedOrigins: [],
            trustProxyHops: 0,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having ten trusted proxy hops', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            ...ANY_PROCESS_ENVIRONMENT,
            PIMIENTO_HTTP_TRUST_PROXY_HOPS: '10',
          });
        });

        it('should return an HttpEnvironment', () => {
          const expected: HttpEnvironment = {
            ...ANY_HTTP_ENVIRONMENT,
            trustProxyHops: 10,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having two forwarding secrets with spaces and an empty entry', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            ...ANY_PROCESS_ENVIRONMENT,
            PIMIENTO_HTTP_FORWARDING_SECRETS:
              ' storefront-forwarding-secret-0123456789 , ,storefront-forwarding-secret-abcdefghij',
          });
        });

        it('should return an HttpEnvironment', () => {
          expect(result).toStrictEqual(
            HttpEnvironmentFixtures.withForwardingSecrets,
          );
        });
      });
    });

    describe('having no forwarding secrets variable', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = httpEnvironmentFromProcessEnvironmentBuilder.build({
            ...ANY_PROCESS_ENVIRONMENT,
            PIMIENTO_HTTP_FORWARDING_SECRETS: undefined,
          });
        });

        it('should return an HttpEnvironment', () => {
          expect(result).toStrictEqual(ANY_HTTP_ENVIRONMENT);
        });
      });
    });

    describe('having three forwarding secrets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_FORWARDING_SECRETS: `storefront-forwarding-secret-0123456789,storefront-forwarding-secret-abcdefghij,storefront-forwarding-secret-0123456789x`,
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_FORWARDING_SECRETS is invalid: expected at most 2 secrets',
            ),
          );
        });
      });
    });

    describe.each<[string, string, number]>([
      ['a forwarding secret shorter than 32 characters', 'short-secret', 1],
      [
        'a second forwarding secret with a space',
        'storefront-forwarding-secret-0123456789,storefront forwarding secret 0123456789',
        2,
      ],
    ])(
      'having %s',
      (_: string, forwardingSecretsFixture: string, position: number) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              httpEnvironmentFromProcessEnvironmentBuilder.build({
                ...ANY_PROCESS_ENVIRONMENT,
                PIMIENTO_HTTP_FORWARDING_SECRETS: forwardingSecretsFixture,
              }),
            );
          });

          it('should throw an EnvironmentInvalidError naming the entry', () => {
            expect(result).toStrictEqual(
              new EnvironmentInvalidError(
                `PIMIENTO_HTTP_FORWARDING_SECRETS entry ${position.toString()} is invalid: expected at least 32 visible ASCII characters other than a comma`,
              ),
            );
          });
        });
      },
    );

    describe('having an allowed origin with a path', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://app.example.com/login',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_ALLOWED_ORIGINS entry 1 is invalid: it is not a bare origin without path, query, fragment, user, or password',
            ),
          );
        });
      });
    });

    describe('having an allowed origin with a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://jsmith@app.example.com',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_ALLOWED_ORIGINS entry 1 is invalid: it is not a bare origin without path, query, fragment, user, or password',
            ),
          );
        });
      });
    });

    describe('having an http allowed origin that is not local', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_ALLOWED_ORIGINS:
                'https://app.example.com,http://app.example.com',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_ALLOWED_ORIGINS entry 2 is invalid: it is not https, or http on localhost or 127.0.0.1',
            ),
          );
        });
      });
    });

    describe('having an allowed origin that is not a URL', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_ALLOWED_ORIGINS: 'app.example.com',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_ALLOWED_ORIGINS entry 1 is invalid: it is not a URL',
            ),
          );
        });
      });
    });

    describe('having an empty host', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_HOST: ' ',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_HOST is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });

    describe('having port 0', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_PORT: '0',
              PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_PORT is invalid: expected an integer from 1 through 65535',
            ),
          );
        });
      });
    });

    describe('having port 65536', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_PORT: '65536',
              PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_PORT is invalid: expected an integer from 1 through 65535',
            ),
          );
        });
      });
    });

    describe('having a fractional port', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_PORT: '80.5',
              PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_PORT is invalid: expected an integer from 1 through 65535',
            ),
          );
        });
      });
    });

    describe('having port 80a', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_PORT: '80a',
              PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_PORT is invalid: expected an integer from 1 through 65535',
            ),
          );
        });
      });
    });

    describe('having no port', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_PORT: undefined,
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_PORT is invalid: expected an integer from 1 through 65535',
            ),
          );
        });
      });
    });

    describe('having eleven trusted proxy hops', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_TRUST_PROXY_HOPS: '11',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_TRUST_PROXY_HOPS is invalid: expected an integer from 0 through 10',
            ),
          );
        });
      });
    });

    describe('having negative trusted proxy hops', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            httpEnvironmentFromProcessEnvironmentBuilder.build({
              ...ANY_PROCESS_ENVIRONMENT,
              PIMIENTO_HTTP_TRUST_PROXY_HOPS: '-1',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_HTTP_TRUST_PROXY_HOPS is invalid: expected an integer from 0 through 10',
            ),
          );
        });
      });
    });
  });
});
