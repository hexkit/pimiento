import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { IndexedProductSynchronizationInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { ProductsChangedAmqpHandler } from '../../amqp/handlers/ProductsChangedAmqpHandler.js';
import { ProductAmqpContainerModule } from './ProductAmqpContainerModule.js';

describe(ProductAmqpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(IndexedProductSynchronizationInputPort)
          .toConstantValue(
            Symbol() as unknown as IndexedProductSynchronizationInputPort,
          );
        container.load(new ProductAmqpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductsChangedAmqpHandler as a singleton', () => {
        const firstBinding: ProductsChangedAmqpHandler = container.get(
          ProductsChangedAmqpHandler,
        );

        expect(firstBinding).toBeInstanceOf(ProductsChangedAmqpHandler);
        expect(container.get(ProductsChangedAmqpHandler)).toBe(firstBinding);
      });
    });
  });
});
