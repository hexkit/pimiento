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
          PIMIENTO_STORE_DATABASE_URL: 'postgres://localhost:5432/store',
          PIMIENTO_STORE_GRPC_HOST: '127.0.0.1',
          PIMIENTO_STORE_GRPC_PORT: '50054',
        };

        result = environmentFromProcessEnvironmentBuilder.build(
          processEnvironmentFixture,
        );
      });

      it('should return an Environment', () => {
        const expected: Environment = {
          databaseUrl: processEnvironmentFixture.PIMIENTO_STORE_DATABASE_URL,
          grpcHost: processEnvironmentFixture.PIMIENTO_STORE_GRPC_HOST,
          grpcPort: processEnvironmentFixture.PIMIENTO_STORE_GRPC_PORT,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
