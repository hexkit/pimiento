import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { ProductGrpcEnvironmentFixtures } from '../fixtures/ProductGrpcEnvironmentFixtures.js';
import { type ProductGrpcProcessEnvironment } from '../models/ProductGrpcProcessEnvironment.js';
import { ProductGrpcEnvironmentFromProcessEnvironmentBuilder } from './ProductGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(ProductGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let productGrpcEnvironmentFromProcessEnvironmentBuilder: ProductGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    productGrpcEnvironmentFromProcessEnvironmentBuilder =
      new ProductGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = productGrpcEnvironmentFromProcessEnvironmentBuilder.build(
            ProductGrpcEnvironmentFixtures.anyProcessEnvironment,
          );
        });

        it('should return a ProductGrpcEnvironment', () => {
          expect(result).toStrictEqual(ProductGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<ProductGrpcProcessEnvironment>, string]>([
      [
        'an empty host',
        { PIMIENTO_PRODUCT_GRPC_HOST: ' ' },
        'PIMIENTO_PRODUCT_GRPC_HOST is invalid: expected a non-empty value',
      ],
      [
        'port 65536',
        { PIMIENTO_PRODUCT_GRPC_PORT: '65536' },
        'PIMIENTO_PRODUCT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
      [
        'no port',
        { PIMIENTO_PRODUCT_GRPC_PORT: undefined },
        'PIMIENTO_PRODUCT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
    ])(
      'having %s',
      (
        _: string,
        overrides: Partial<ProductGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              productGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...ProductGrpcEnvironmentFixtures.anyProcessEnvironment,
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
