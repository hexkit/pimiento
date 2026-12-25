import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { ProductGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/ProductGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { ProductGrpcEnvironmentFixtures } from '../../../application/fixtures/ProductGrpcEnvironmentFixtures.js';
import { type ProductGrpcProcessEnvironment } from '../../../application/models/ProductGrpcProcessEnvironment.js';
import { ProductGrpcEnvironmentService } from '../../../application/services/ProductGrpcEnvironmentService.js';
import { ProductGrpcEnvContainerModule } from './ProductGrpcEnvContainerModule.js';

describe(ProductGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<ProductGrpcProcessEnvironment> =
          {
            get: (): ProductGrpcProcessEnvironment =>
              ProductGrpcEnvironmentFixtures.anyProcessEnvironment,
          };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new ProductGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind ProductGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: ProductGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(ProductGrpcEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(ProductGrpcEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind ProductGrpcEnvironmentService as a singleton', () => {
        const firstBinding: ProductGrpcEnvironmentService = container.get(
          ProductGrpcEnvironmentService,
        );

        expect(container.get(ProductGrpcEnvironmentService)).toBe(firstBinding);
      });

      it('should build the ProductGrpcEnvironment from the config', () => {
        expect(
          container.get(ProductGrpcEnvironmentService).get(),
        ).toStrictEqual(ProductGrpcEnvironmentFixtures.any);
      });
    });
  });
});
