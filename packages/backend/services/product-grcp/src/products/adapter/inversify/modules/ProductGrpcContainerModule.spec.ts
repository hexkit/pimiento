import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ProductManagementInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductGrpcService } from '../../grpc/services/ProductGrpcService.js';
import { ProductGrpcContainerModule } from './ProductGrpcContainerModule.js';

describe(ProductGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ProductManagementInputPort)
          .toConstantValue(Symbol() as unknown as ProductManagementInputPort);
        container.load(new ProductGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductGrpcService as a singleton', () => {
        const firstBinding: ProductGrpcService =
          container.get(ProductGrpcService);

        expect(firstBinding).toBeInstanceOf(ProductGrpcService);
        expect(container.get(ProductGrpcService)).toBe(firstBinding);
      });
    });
  });
});
