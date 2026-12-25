import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type ShippingProfileDirectoryProcessEnvironment } from '../models/ShippingProfileDirectoryProcessEnvironment.js';
import { ShippingProfileDirectoryEnvironmentService } from './ShippingProfileDirectoryEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(ShippingProfileDirectoryEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a fulfillment gRPC address', 'localhost:50051'],
      ['a fulfillment gRPC address within white space', ' localhost:50051 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<ShippingProfileDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new ShippingProfileDirectoryEnvironmentService(
            configServiceMock,
          ).get();
        });

        it('should return the shipping profile directory environment', () => {
          expect(result).toStrictEqual({
            fulfillmentGrpcAddress: 'localhost:50051',
          });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no fulfillment gRPC address', undefined],
      ['a blank fulfillment gRPC address', '  '],
    ])('having %s', (_: string, addressFixture: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<ShippingProfileDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new ShippingProfileDirectoryEnvironmentService(
              configServiceMock,
            ).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
