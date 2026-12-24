import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { PriceGrpcEnvironmentFixtures } from '../fixtures/PriceGrpcEnvironmentFixtures.js';
import { type PriceGrpcProcessEnvironment } from '../models/PriceGrpcProcessEnvironment.js';
import { PriceGrpcEnvironmentFromProcessEnvironmentBuilder } from './PriceGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(PriceGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let priceGrpcEnvironmentFromProcessEnvironmentBuilder: PriceGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    priceGrpcEnvironmentFromProcessEnvironmentBuilder =
      new PriceGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = priceGrpcEnvironmentFromProcessEnvironmentBuilder.build(
            PriceGrpcEnvironmentFixtures.anyProcessEnvironment,
          );
        });

        it('should return a PriceGrpcEnvironment', () => {
          expect(result).toStrictEqual(PriceGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<PriceGrpcProcessEnvironment>, string]>([
      [
        'an empty host',
        { PIMIENTO_PRICE_GRPC_HOST: ' ' },
        'PIMIENTO_PRICE_GRPC_HOST is invalid: expected a non-empty value',
      ],
      [
        'port 65536',
        { PIMIENTO_PRICE_GRPC_PORT: '65536' },
        'PIMIENTO_PRICE_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
      [
        'no port',
        { PIMIENTO_PRICE_GRPC_PORT: undefined },
        'PIMIENTO_PRICE_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
    ])(
      'having %s',
      (
        _: string,
        overrides: Partial<PriceGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              priceGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...PriceGrpcEnvironmentFixtures.anyProcessEnvironment,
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
