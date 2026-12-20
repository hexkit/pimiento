import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { StoreGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/StoreGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { StoreGrpcEnvironmentFixtures } from '../../../application/fixtures/StoreGrpcEnvironmentFixtures.js';
import { type StoreGrpcProcessEnvironment } from '../../../application/models/StoreGrpcProcessEnvironment.js';
import { StoreGrpcEnvironmentService } from '../../../application/services/StoreGrpcEnvironmentService.js';
import { StoreGrpcEnvContainerModule } from './StoreGrpcEnvContainerModule.js';

describe(StoreGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<StoreGrpcProcessEnvironment> = {
          get: (): StoreGrpcProcessEnvironment =>
            StoreGrpcEnvironmentFixtures.anyProcessEnvironment,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new StoreGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind StoreGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: StoreGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(StoreGrpcEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(StoreGrpcEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind StoreGrpcEnvironmentService as a singleton', () => {
        const firstBinding: StoreGrpcEnvironmentService = container.get(
          StoreGrpcEnvironmentService,
        );

        expect(container.get(StoreGrpcEnvironmentService)).toBe(firstBinding);
      });

      it('should build the StoreGrpcEnvironment from the config', () => {
        expect(container.get(StoreGrpcEnvironmentService).get()).toStrictEqual(
          StoreGrpcEnvironmentFixtures.any,
        );
      });
    });
  });
});
