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
        'PIMIENTO_SEED_AUTH_GRPC_ADDRESS',
        environmentFixture.authGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS',
        environmentFixture.fulfillmentGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_MAILDEV_URL',
        environmentFixture.maildevUrl,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_PRICE_GRPC_ADDRESS',
        environmentFixture.priceGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS',
        environmentFixture.productGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_STORE_GRPC_ADDRESS',
        environmentFixture.storeGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_TAX_GRPC_ADDRESS',
        environmentFixture.taxGrpcAddress,
      );
      vitest.stubEnv(
        'PIMIENTO_SEED_USER_PASSWORD',
        environmentFixture.userPassword,
      );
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
