import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductVariantManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductVariantGrpcService } from '../../grpc/services/ProductVariantGrpcService.js';
import { ProductVariantGrpcContainerModule } from './ProductVariantGrpcContainerModule.js';

describe(ProductVariantGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductVariantManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ProductVariantManagementInputPort,
          );
        container.load(new ProductVariantGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductVariantGrpcService as a singleton', () => {
        const firstBinding: ProductVariantGrpcService = container.get(
          ProductVariantGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ProductVariantGrpcService);
        expect(container.get(ProductVariantGrpcService)).toBe(firstBinding);
      });
    });
  });
});
