import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { StoreGrpcEnvironmentFixtures } from '../fixtures/StoreGrpcEnvironmentFixtures.js';
import { type StoreGrpcProcessEnvironment } from '../models/StoreGrpcProcessEnvironment.js';
import { StoreGrpcEnvironmentFromProcessEnvironmentBuilder } from './StoreGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(StoreGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let storeGrpcEnvironmentFromProcessEnvironmentBuilder: StoreGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    storeGrpcEnvironmentFromProcessEnvironmentBuilder =
      new StoreGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = storeGrpcEnvironmentFromProcessEnvironmentBuilder.build(
            StoreGrpcEnvironmentFixtures.anyProcessEnvironment,
          );
        });

        it('should return a StoreGrpcEnvironment', () => {
          expect(result).toStrictEqual(StoreGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<StoreGrpcProcessEnvironment>, string]>([
      [
        'an empty host',
        { PIMIENTO_STORE_GRPC_HOST: ' ' },
        'PIMIENTO_STORE_GRPC_HOST is invalid: expected a non-empty value',
      ],
      [
        'port 65536',
        { PIMIENTO_STORE_GRPC_PORT: '65536' },
        'PIMIENTO_STORE_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
      [
        'no port',
        { PIMIENTO_STORE_GRPC_PORT: undefined },
        'PIMIENTO_STORE_GRPC_PORT is invalid: expected an integer from 0 through 65535',
      ],
    ])(
      'having %s',
      (
        _: string,
        overrides: Partial<StoreGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              storeGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...StoreGrpcEnvironmentFixtures.anyProcessEnvironment,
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
