import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { readEnvironment } from './readEnvironment.js';

describe(readEnvironment, () => {
  describe('having a valid process environment', () => {
    let environmentFixture: Environment;

    beforeAll(() => {
      environmentFixture = EnvironmentFixtures.any;

      vitest.stubEnv(
        'PIMIENTO_E2E_AUTH_GRPC_ADDRESS',
        environmentFixture.authGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_E2E_HTTP_API_URL',
        environmentFixture.httpApiUrl,
      );
      vitest.stubEnv(
        'PIMIENTO_E2E_HTTP_FORWARDING_SECRET',
        environmentFixture.forwardingSecret,
      );
      vitest.stubEnv('PIMIENTO_E2E_MAILDEV_URL', environmentFixture.maildevUrl);
    });

    afterAll(() => {
      vitest.unstubAllEnvs();
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readEnvironment();
      });

      it('should return the environment', () => {
        expect(result).toStrictEqual(environmentFixture);
      });
    });
  });
});
