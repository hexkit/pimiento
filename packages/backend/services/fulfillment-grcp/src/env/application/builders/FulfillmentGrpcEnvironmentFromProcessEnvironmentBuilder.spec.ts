import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { FulfillmentGrpcEnvironmentFixtures } from '../fixtures/FulfillmentGrpcEnvironmentFixtures.js';
import { type FulfillmentGrpcProcessEnvironment } from '../models/FulfillmentGrpcProcessEnvironment.js';
import { FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder } from './FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder, () => {
  let fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder: FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder =
      new FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a well-formed process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result =
            fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.build(
              FulfillmentGrpcEnvironmentFixtures.anyProcessEnvironment,
            );
        });

        it('should return a FulfillmentGrpcEnvironment', () => {
          expect(result).toStrictEqual(FulfillmentGrpcEnvironmentFixtures.any);
        });
      });
    });

    describe.each<[string, Partial<FulfillmentGrpcProcessEnvironment>, string]>(
      [
        [
          'an empty host',
          { PIMIENTO_FULFILLMENT_GRPC_HOST: ' ' },
          'PIMIENTO_FULFILLMENT_GRPC_HOST is invalid: expected a non-empty value',
        ],
        [
          'port 65536',
          { PIMIENTO_FULFILLMENT_GRPC_PORT: '65536' },
          'PIMIENTO_FULFILLMENT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
        ],
        [
          'no port',
          { PIMIENTO_FULFILLMENT_GRPC_PORT: undefined },
          'PIMIENTO_FULFILLMENT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        overrides: Partial<FulfillmentGrpcProcessEnvironment>,
        message: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.build({
                ...FulfillmentGrpcEnvironmentFixtures.anyProcessEnvironment,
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
