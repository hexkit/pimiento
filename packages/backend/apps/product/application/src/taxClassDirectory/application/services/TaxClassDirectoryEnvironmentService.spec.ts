import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type TaxClassDirectoryProcessEnvironment } from '../models/TaxClassDirectoryProcessEnvironment.js';
import { TaxClassDirectoryEnvironmentService } from './TaxClassDirectoryEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(TaxClassDirectoryEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a tax gRPC address', 'localhost:50051'],
      ['a tax gRPC address within white space', ' localhost:50051 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<TaxClassDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new TaxClassDirectoryEnvironmentService(
            configServiceMock,
          ).get();
        });

        it('should return the tax class directory environment', () => {
          expect(result).toStrictEqual({
            taxGrpcAddress: 'localhost:50051',
          });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no tax gRPC address', undefined],
      ['a blank tax gRPC address', '  '],
    ])('having %s', (_: string, addressFixture: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<TaxClassDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new TaxClassDirectoryEnvironmentService(configServiceMock).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
