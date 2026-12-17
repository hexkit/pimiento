import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentFromProcessEnvironmentBuilder } from './EnvironmentFromProcessEnvironmentBuilder.js';

const INVALID_HOST_MESSAGE: string =
  'PIMIENTO_METRICS_HOST is invalid: expected a non-empty value';
const INVALID_PORT_MESSAGE: string =
  'PIMIENTO_METRICS_PORT is invalid: expected an integer from 1 through 65535';

function buildProcessEnvironment(environment: Environment): ProcessEnvironment {
  return {
    PIMIENTO_METRICS_HOST: environment.host,
    PIMIENTO_METRICS_PORT: environment.port.toString(),
  };
}

const VALID_PROCESS_ENVIRONMENT: ProcessEnvironment = buildProcessEnvironment(
  EnvironmentFixtures.any,
);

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
    describe.each<[string, Environment]>([
      ['a valid process environment', EnvironmentFixtures.any],
      [
        'a host that listens on every interface',
        { ...EnvironmentFixtures.any, host: '0.0.0.0' },
      ],
    ])('having %s', (_: string, environmentFixture: Environment) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = environmentFromProcessEnvironmentBuilder.build(
            buildProcessEnvironment(environmentFixture),
          );
        });

        it('should return an Environment', () => {
          expect(result).toStrictEqual(environmentFixture);
        });
      });
    });

    describe.each<[string, Partial<ProcessEnvironment>, string]>([
      ['no host', { PIMIENTO_METRICS_HOST: undefined }, INVALID_HOST_MESSAGE],
      ['a blank host', { PIMIENTO_METRICS_HOST: '  ' }, INVALID_HOST_MESSAGE],
      ['no port', { PIMIENTO_METRICS_PORT: undefined }, INVALID_PORT_MESSAGE],
      ['port 0', { PIMIENTO_METRICS_PORT: '0' }, INVALID_PORT_MESSAGE],
      ['port 65536', { PIMIENTO_METRICS_PORT: '65536' }, INVALID_PORT_MESSAGE],
      [
        'a port that is not a number',
        { PIMIENTO_METRICS_PORT: 'metrics' },
        INVALID_PORT_MESSAGE,
      ],
    ])(
      'having %s',
      (
        _: string,
        processEnvironmentOverride: Partial<ProcessEnvironment>,
        expectedMessage: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = captureError(() =>
              environmentFromProcessEnvironmentBuilder.build({
                ...VALID_PROCESS_ENVIRONMENT,
                ...processEnvironmentOverride,
              }),
            );
          });

          it('should throw an EnvironmentInvalidError', () => {
            expect(result).toBeInstanceOf(EnvironmentInvalidError);
          });

          it('should name the variable', () => {
            expect((result as EnvironmentInvalidError).message).toBe(
              expectedMessage,
            );
          });
        });
      },
    );
  });
});
