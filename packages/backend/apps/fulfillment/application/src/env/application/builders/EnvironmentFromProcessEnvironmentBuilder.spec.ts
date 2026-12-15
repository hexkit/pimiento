import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

const PROCESS_ENVIRONMENT_FIXTURE: ProcessEnvironment = {
  PIMIENTO_FULFULLMENT_DATABASE_URL: 'postgres://localhost:5432/fulfillment',
  PIMIENTO_FULFULLMENT_GRPC_HOST: '127.0.0.1',
  PIMIENTO_FULFULLMENT_GRPC_PORT: '50051',
};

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
            PROCESS_ENVIRONMENT_FIXTURE,
          );
        });

        it('should return an Environment', () => {
          const expected: Environment = {
            databaseUrl: 'postgres://localhost:5432/fulfillment',
            grpcHost: '127.0.0.1',
            grpcPort: '50051',
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a process environment with port 0 and surrounding spaces', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build({
            ...PROCESS_ENVIRONMENT_FIXTURE,
            PIMIENTO_FULFULLMENT_GRPC_HOST: ' 0.0.0.0 ',
            PIMIENTO_FULFULLMENT_GRPC_PORT: ' 0 ',
          });
        });

        it('should return an Environment with trimmed values', () => {
          const expected: Environment = {
            databaseUrl: 'postgres://localhost:5432/fulfillment',
            grpcHost: '0.0.0.0',
            grpcPort: '0',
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
              PIMIENTO_FULFULLMENT_DATABASE_URL: undefined,
              PIMIENTO_FULFULLMENT_GRPC_HOST: undefined,
              PIMIENTO_FULFULLMENT_GRPC_PORT: undefined,
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming every variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              [
                'PIMIENTO_FULFULLMENT_DATABASE_URL is invalid: expected a postgres or postgresql URL',
                'PIMIENTO_FULFULLMENT_GRPC_HOST is invalid: expected a non-empty value',
                'PIMIENTO_FULFULLMENT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
              ].join('\n'),
            ),
          );
        });
      });
    });

    describe('having a process environment with port 65536', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            environmentFromProcessEnvironmentBuilder.build({
              ...PROCESS_ENVIRONMENT_FIXTURE,
              PIMIENTO_FULFULLMENT_GRPC_PORT: '65536',
            }),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_FULFULLMENT_GRPC_PORT is invalid: expected an integer from 0 through 65535',
            ),
          );
        });
      });
    });
  });
});
