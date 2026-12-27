import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { TaxGrpcEnvironmentFixtures } from '../fixtures/TaxGrpcEnvironmentFixtures.js';
import { type TaxGrpcProcessEnvironment } from '../models/TaxGrpcProcessEnvironment.js';
import { TaxGrpcEnvironmentFromProcessEnvironmentBuilder } from './TaxGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(TaxGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let taxGrpcEnvironmentFromProcessEnvironmentBuilder: TaxGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    taxGrpcEnvironmentFromProcessEnvironmentBuilder =
      new TaxGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = taxGrpcEnvironmentFromProcessEnvironmentBuilder.build(
            TaxGrpcEnvironmentFixtures.anyProcessEnvironment,
          );
        });

        it('should return a TaxGrpcEnvironment', () => {
          expect(result).toStrictEqual(TaxGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<TaxGrpcProcessEnvironment>, string]>([
      [
        'an empty host',
        { PIMIENTO_TAX_GRPC_HOST: ' ' },
        'PIMIENTO_TAX_GRPC_HOST is invalid: expected a non-empty value',
      ],
      [
        'port 65536',
        { PIMIENTO_TAX_GRPC_PORT: '65536' },
        'PIMIENTO_TAX_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
      [
        'no port',
        { PIMIENTO_TAX_GRPC_PORT: undefined },
        'PIMIENTO_TAX_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
    ])(
      'having %s',
      (
        _: string,
        overrides: Partial<TaxGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              taxGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...TaxGrpcEnvironmentFixtures.anyProcessEnvironment,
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
