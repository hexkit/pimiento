import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { TaxGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/TaxGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { TaxGrpcEnvironmentFixtures } from '../../../application/fixtures/TaxGrpcEnvironmentFixtures.js';
import { type TaxGrpcProcessEnvironment } from '../../../application/models/TaxGrpcProcessEnvironment.js';
import { TaxGrpcEnvironmentService } from '../../../application/services/TaxGrpcEnvironmentService.js';
import { TaxGrpcEnvContainerModule } from './TaxGrpcEnvContainerModule.js';

describe(TaxGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<TaxGrpcProcessEnvironment> = {
          get: (): TaxGrpcProcessEnvironment =>
            TaxGrpcEnvironmentFixtures.anyProcessEnvironment,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new TaxGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind TaxGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: TaxGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(TaxGrpcEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(TaxGrpcEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind TaxGrpcEnvironmentService as a singleton', () => {
        const firstBinding: TaxGrpcEnvironmentService = container.get(
          TaxGrpcEnvironmentService,
        );

        expect(container.get(TaxGrpcEnvironmentService)).toBe(firstBinding);
      });

      it('should build the TaxGrpcEnvironment from the config', () => {
        expect(container.get(TaxGrpcEnvironmentService).get()).toStrictEqual(
          TaxGrpcEnvironmentFixtures.any,
        );
      });
    });
  });
});
