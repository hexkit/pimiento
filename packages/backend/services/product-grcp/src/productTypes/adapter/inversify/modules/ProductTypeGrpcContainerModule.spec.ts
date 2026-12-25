import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductTypeManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductTypeGrpcService } from '../../grpc/services/ProductTypeGrpcService.js';
import { ProductTypeGrpcContainerModule } from './ProductTypeGrpcContainerModule.js';

describe(ProductTypeGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductTypeManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ProductTypeManagementInputPort,
          );
        container.load(new ProductTypeGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductTypeGrpcService as a singleton', () => {
        const firstBinding: ProductTypeGrpcService = container.get(
          ProductTypeGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ProductTypeGrpcService);
        expect(container.get(ProductTypeGrpcService)).toBe(firstBinding);
      });
    });
  });
});
