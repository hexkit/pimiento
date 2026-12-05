import { beforeAll, describe, expect, it } from 'vitest';

import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

describe(EnvironmentFromProcessEnvironmentBuilder, () => {
  let environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder;

  beforeAll(() => {
    environmentFromProcessEnvironmentBuilder =
      new EnvironmentFromProcessEnvironmentBuilder();
  });

  describe('.build', () => {
    describe('when called', () => {
      let processEnvironmentFixture: ProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_FULFULLMENT_DATABASE_URL:
            'postgres://localhost:5432/fulfillment',
        };

        result = environmentFromProcessEnvironmentBuilder.build(
          processEnvironmentFixture,
        );
      });

      it('should return an Environment', () => {
        const expected: Environment = {
          databaseUrl:
            processEnvironmentFixture.PIMIENTO_FULFULLMENT_DATABASE_URL,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
