import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { CartGrpcEnvironmentFixtures } from '../fixtures/CartGrpcEnvironmentFixtures.js';
import { type CartGrpcProcessEnvironment } from '../models/CartGrpcProcessEnvironment.js';
import { CartGrpcEnvironmentFromProcessEnvironmentBuilder } from './CartGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(CartGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let cartGrpcEnvironmentFromProcessEnvironmentBuilder: CartGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    cartGrpcEnvironmentFromProcessEnvironmentBuilder =
      new CartGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = cartGrpcEnvironmentFromProcessEnvironmentBuilder.build(
            CartGrpcEnvironmentFixtures.anyProcessEnvironment,
          );
        });

        it('should return a CartGrpcEnvironment', () => {
          expect(result).toStrictEqual(CartGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<CartGrpcProcessEnvironment>, string]>([
      [
        'an empty host',
        { PIMIENTO_CART_GRPC_HOST: ' ' },
        'PIMIENTO_CART_GRPC_HOST is invalid: expected a non-empty value',
      ],
      [
        'port 65536',
        { PIMIENTO_CART_GRPC_PORT: '65536' },
        'PIMIENTO_CART_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
      [
        'no port',
        { PIMIENTO_CART_GRPC_PORT: undefined },
        'PIMIENTO_CART_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
    ])(
      'having %s',
      (
        _: string,
        overrides: Partial<CartGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              cartGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...CartGrpcEnvironmentFixtures.anyProcessEnvironment,
                ...overrides,
              }),
            );
          });

          it('should throw an EnvironmentInvalidError naming the variable', () => {
            expect(result).toStrictEqual(new EnvironmentInvalidError(message));
          });
        });
      },
    );
  });
});
