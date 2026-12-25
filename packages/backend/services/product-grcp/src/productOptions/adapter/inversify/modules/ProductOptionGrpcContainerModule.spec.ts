import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductOptionManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductOptionGrpcService } from '../../grpc/services/ProductOptionGrpcService.js';
import { ProductOptionGrpcContainerModule } from './ProductOptionGrpcContainerModule.js';

describe(ProductOptionGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductOptionManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ProductOptionManagementInputPort,
          );
        container.load(new ProductOptionGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductOptionGrpcService as a singleton', () => {
        const firstBinding: ProductOptionGrpcService = container.get(
          ProductOptionGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ProductOptionGrpcService);
        expect(container.get(ProductOptionGrpcService)).toBe(firstBinding);
      });
    });
  });
});
