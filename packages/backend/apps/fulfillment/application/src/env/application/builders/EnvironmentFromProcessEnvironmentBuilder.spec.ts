import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { ProcessEnvironmentFixtures } from '../fixtures/ProcessEnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(EnvironmentFromProcessEnvironmentBuilder, () => {
  let environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    environmentFromProcessEnvironmentBuilder =
      new EnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            ProcessEnvironmentFixtures.any,
          );
        });

        it('should return an Environment', () => {
          const expected: Environment = {
            databaseUrl: 'postgres://localhost:5432/fulfillment',
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having an empty process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build({
              PIMIENTO_FULFILLMENT_DATABASE_URL: undefined,
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_FULFILLMENT_DATABASE_URL is invalid: expected a postgres or postgresql URL',
            ),
          );
        });
      });
    });
  });
});
