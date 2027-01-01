import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type FulfillmentDirectoryProcessEnvironment } from '../models/FulfillmentDirectoryProcessEnvironment.js';
import { FulfillmentDirectoryEnvironmentService } from './FulfillmentDirectoryEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(FulfillmentDirectoryEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a store gRPC address', 'localhost:50054'],
      ['a store gRPC address within white space', ' localhost:50054 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<FulfillmentDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new FulfillmentDirectoryEnvironmentService(
            configServiceMock,
          ).get();
        });

        it('should return the store directory environment', () => {
          expect(result).toStrictEqual({
            fulfillmentGrpcAddress: 'localhost:50054',
          });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no store gRPC address', undefined],
      ['a blank store gRPC address', '  '],
    ])('having %s', (_: string, addressFixture: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<FulfillmentDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new FulfillmentDirectoryEnvironmentService(configServiceMock).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
