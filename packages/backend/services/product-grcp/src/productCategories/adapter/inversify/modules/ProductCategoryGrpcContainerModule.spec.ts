import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductCategoryManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductCategoryGrpcService } from '../../grpc/services/ProductCategoryGrpcService.js';
import { ProductCategoryGrpcContainerModule } from './ProductCategoryGrpcContainerModule.js';

describe(ProductCategoryGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductCategoryManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ProductCategoryManagementInputPort,
          );
        container.load(new ProductCategoryGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductCategoryGrpcService as a singleton', () => {
        const firstBinding: ProductCategoryGrpcService = container.get(
          ProductCategoryGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ProductCategoryGrpcService);
        expect(container.get(ProductCategoryGrpcService)).toBe(firstBinding);
      });
    });
  });
});
