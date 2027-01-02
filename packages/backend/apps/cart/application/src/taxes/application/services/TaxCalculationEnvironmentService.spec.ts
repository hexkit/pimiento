import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type TaxCalculationProcessEnvironment } from '../models/TaxCalculationProcessEnvironment.js';
import { TaxCalculationEnvironmentService } from './TaxCalculationEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(TaxCalculationEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a tax gRPC address', 'localhost:50056'],
      ['a tax gRPC address within white space', ' localhost:50056 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<TaxCalculationProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_TAX_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new TaxCalculationEnvironmentService(
            configServiceMock,
          ).get();
        });

        it('should return the tax calculation environment', () => {
          expect(result).toStrictEqual({
            taxGrpcAddress: 'localhost:50056',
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
            ConfigService<TaxCalculationProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_TAX_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new TaxCalculationEnvironmentService(configServiceMock).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_CART_TAX_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
