import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductTagManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductTagGrpcService } from '../../grpc/services/ProductTagGrpcService.js';
import { ProductTagGrpcContainerModule } from './ProductTagGrpcContainerModule.js';

describe(ProductTagGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductTagManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ProductTagManagementInputPort,
          );
        container.load(new ProductTagGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductTagGrpcService as a singleton', () => {
        const firstBinding: ProductTagGrpcService = container.get(
          ProductTagGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ProductTagGrpcService);
        expect(container.get(ProductTagGrpcService)).toBe(firstBinding);
      });
    });
  });
});
