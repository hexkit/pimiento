import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { FulfillmentGrpcEnvironmentFixtures } from '../../../application/fixtures/FulfillmentGrpcEnvironmentFixtures.js';
import { type FulfillmentGrpcProcessEnvironment } from '../../../application/models/FulfillmentGrpcProcessEnvironment.js';
import { FulfillmentGrpcEnvironmentService } from '../../../application/services/FulfillmentGrpcEnvironmentService.js';
import { FulfillmentGrpcEnvContainerModule } from './FulfillmentGrpcEnvContainerModule.js';

describe(FulfillmentGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<FulfillmentGrpcProcessEnvironment> =
          {
            get: (): FulfillmentGrpcProcessEnvironment =>
              FulfillmentGrpcEnvironmentFixtures.anyProcessEnvironment,
          };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new FulfillmentGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(
            FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder,
          );

        expect(
          container.get(
            FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder,
          ),
        ).toBe(firstBinding);
      });

      it('should bind FulfillmentGrpcEnvironmentService as a singleton', () => {
        const firstBinding: FulfillmentGrpcEnvironmentService = container.get(
          FulfillmentGrpcEnvironmentService,
        );

        expect(container.get(FulfillmentGrpcEnvironmentService)).toBe(
          firstBinding,
        );
      });

      it('should build the FulfillmentGrpcEnvironment from the config', () => {
        expect(
          container.get(FulfillmentGrpcEnvironmentService).get(),
        ).toStrictEqual(FulfillmentGrpcEnvironmentFixtures.any);
      });
    });
  });
});
