import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { PriceGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/PriceGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { PriceGrpcEnvironmentFixtures } from '../../../application/fixtures/PriceGrpcEnvironmentFixtures.js';
import { type PriceGrpcProcessEnvironment } from '../../../application/models/PriceGrpcProcessEnvironment.js';
import { PriceGrpcEnvironmentService } from '../../../application/services/PriceGrpcEnvironmentService.js';
import { PriceGrpcEnvContainerModule } from './PriceGrpcEnvContainerModule.js';

describe(PriceGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<PriceGrpcProcessEnvironment> = {
          get: (): PriceGrpcProcessEnvironment =>
            PriceGrpcEnvironmentFixtures.anyProcessEnvironment,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new PriceGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind PriceGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: PriceGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(PriceGrpcEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(PriceGrpcEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind PriceGrpcEnvironmentService as a singleton', () => {
        const firstBinding: PriceGrpcEnvironmentService = container.get(
          PriceGrpcEnvironmentService,
        );

        expect(container.get(PriceGrpcEnvironmentService)).toBe(firstBinding);
      });

      it('should build the PriceGrpcEnvironment from the config', () => {
        expect(container.get(PriceGrpcEnvironmentService).get()).toStrictEqual(
          PriceGrpcEnvironmentFixtures.any,
        );
      });
    });
  });
});
