import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { CartGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/CartGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { CartGrpcEnvironmentFixtures } from '../../../application/fixtures/CartGrpcEnvironmentFixtures.js';
import { type CartGrpcProcessEnvironment } from '../../../application/models/CartGrpcProcessEnvironment.js';
import { CartGrpcEnvironmentService } from '../../../application/services/CartGrpcEnvironmentService.js';
import { CartGrpcEnvContainerModule } from './CartGrpcEnvContainerModule.js';

describe(CartGrpcEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: ConfigService<CartGrpcProcessEnvironment> = {
          get: (): CartGrpcProcessEnvironment =>
            CartGrpcEnvironmentFixtures.anyProcessEnvironment,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new CartGrpcEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind CartGrpcEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: CartGrpcEnvironmentFromProcessEnvironmentBuilder =
          container.get(CartGrpcEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(CartGrpcEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind CartGrpcEnvironmentService as a singleton', () => {
        const firstBinding: CartGrpcEnvironmentService = container.get(
          CartGrpcEnvironmentService,
        );

        expect(container.get(CartGrpcEnvironmentService)).toBe(firstBinding);
      });

      it('should build the CartGrpcEnvironment from the config', () => {
        expect(container.get(CartGrpcEnvironmentService).get()).toStrictEqual(
          CartGrpcEnvironmentFixtures.any,
        );
      });
    });
  });
});
