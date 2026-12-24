import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type PriceSetProcessEnvironment } from '../models/PriceSetProcessEnvironment.js';
import { PriceSetEnvironmentService } from './PriceSetEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(PriceSetEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a price gRPC address', 'localhost:50052'],
      ['a price gRPC address within white space', ' localhost:50052 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<PriceSetProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new PriceSetEnvironmentService(configServiceMock).get();
        });

        it('should return the price set environment', () => {
          expect(result).toStrictEqual({ priceGrpcAddress: 'localhost:50052' });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no price gRPC address', undefined],
      ['a blank price gRPC address', '  '],
    ])('having %s', (_: string, addressFixture: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<PriceSetProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new PriceSetEnvironmentService(configServiceMock).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
