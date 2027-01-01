import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import {
  ProductServiceClient,
  ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { productCatalogOutputPortIdentifier } from '../../../application/ports/ProductCatalogOutputPort.js';
import { CatalogItemFinder } from '../../../application/services/CatalogItemFinder.js';
import { ProductCatalogEnvironmentService } from '../../../application/services/ProductCatalogEnvironmentService.js';
import { ProductCatalogGrpcAdapter } from '../../grpc/adapters/ProductCatalogGrpcAdapter.js';
import { ProductCatalogContainerModule } from './ProductCatalogContainerModule.js';

describe(ProductCatalogContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          configServiceIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({
            get: (): object => ({
              PIMIENTO_CART_PRODUCT_GRPC_ADDRESS: 'localhost:50000',
            }),
          });
        }

        container.load(new ProductCatalogContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'ProductCatalogOutputPort',
          productCatalogOutputPortIdentifier,
          ProductCatalogGrpcAdapter,
        ],
        ['CatalogItemFinder', CatalogItemFinder, CatalogItemFinder],
        ['ProductServiceClient', ProductServiceClient, ProductServiceClient],
        [
          'ProductVariantServiceClient',
          ProductVariantServiceClient,
          ProductVariantServiceClient,
        ],
        [
          'ProductCatalogEnvironmentService',
          ProductCatalogEnvironmentService,
          ProductCatalogEnvironmentService,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          implementation: Newable<object>,
        ) => {
          const instance: object = container.get(serviceIdentifier);

          expect(instance).toBeInstanceOf(implementation);
          expect(container.get(serviceIdentifier)).toBe(instance);
        },
      );
    });
  });
});
