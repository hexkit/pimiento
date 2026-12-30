import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import { PriceServiceClient } from '@pimiento/backend-price-currency-grpc';
import {
  IndexedProductServiceClient,
  ProductServiceClient,
  ProductCategoryServiceClient,
  ProductOptionServiceClient,
  ProductTagServiceClient,
  ProductTypeServiceClient,
  ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { ProductCategoryHttpController } from '../../http/controllers/ProductCategoryHttpController.js';
import { ProductHttpController } from '../../http/controllers/ProductHttpController.js';
import { ProductOptionHttpController } from '../../http/controllers/ProductOptionHttpController.js';
import { ProductSearchHttpController } from '../../http/controllers/ProductSearchHttpController.js';
import { ProductTagHttpController } from '../../http/controllers/ProductTagHttpController.js';
import { ProductTypeHttpController } from '../../http/controllers/ProductTypeHttpController.js';
import { ProductVariantHttpController } from '../../http/controllers/ProductVariantHttpController.js';
import { ProductHttpContainerModule } from './ProductHttpContainerModule.js';

const {
  createInsecureMock,
  indexedProductServiceClientMock,
  insecureCredentialsFixture,
  productServiceClientMock,
  productCategoryServiceClientMock,
  productOptionServiceClientMock,
  productTagServiceClientMock,
  productTypeServiceClientMock,
  productVariantServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    indexedProductServiceClientMock: vitest.fn(
      function IndexedProductServiceClient(): void {},
    ),
    insecureCredentialsFixture: insecureCredentials,
    productCategoryServiceClientMock: vitest.fn(
      function ProductCategoryServiceClient(): void {},
    ),
    productOptionServiceClientMock: vitest.fn(
      function ProductOptionServiceClient(): void {},
    ),
    productServiceClientMock: vitest.fn(
      function ProductServiceClient(): void {},
    ),
    productTagServiceClientMock: vitest.fn(
      function ProductTagServiceClient(): void {},
    ),
    productTypeServiceClientMock: vitest.fn(
      function ProductTypeServiceClient(): void {},
    ),
    productVariantServiceClientMock: vitest.fn(
      function ProductVariantServiceClient(): void {},
    ),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(
  import('@pimiento/backend-product-grpc'),
  async (importOriginal) => ({
    ...(await importOriginal()),
    IndexedProductServiceClient:
      indexedProductServiceClientMock as unknown as typeof IndexedProductServiceClient,
    ProductCategoryServiceClient:
      productCategoryServiceClientMock as unknown as typeof ProductCategoryServiceClient,
    ProductOptionServiceClient:
      productOptionServiceClientMock as unknown as typeof ProductOptionServiceClient,
    ProductServiceClient:
      productServiceClientMock as unknown as typeof ProductServiceClient,
    ProductTagServiceClient:
      productTagServiceClientMock as unknown as typeof ProductTagServiceClient,
    ProductTypeServiceClient:
      productTypeServiceClientMock as unknown as typeof ProductTypeServiceClient,
    ProductVariantServiceClient:
      productVariantServiceClientMock as unknown as typeof ProductVariantServiceClient,
  }),
);

describe(ProductHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container
          .bind(PriceServiceClient)
          .toConstantValue(
            {} as Partial<PriceServiceClient> as PriceServiceClient,
          );
        container
          .bind(StoreServiceClient)
          .toConstantValue(
            {} as Partial<StoreServiceClient> as StoreServiceClient,
          );
        container.load(new ProductHttpContainerModule());

        container.get(IndexedProductServiceClient);
        container.get(ProductServiceClient);
        container.get(ProductCategoryServiceClient);
        container.get(ProductOptionServiceClient);
        container.get(ProductTagServiceClient);
        container.get(ProductTypeServiceClient);
        container.get(ProductVariantServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one indexed product client for the product gRPC address with insecure credentials', () => {
        expect(indexedProductServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product client for the product gRPC address with insecure credentials', () => {
        expect(productServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product category client for the product gRPC address with insecure credentials', () => {
        expect(
          productCategoryServiceClientMock,
        ).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product option client for the product gRPC address with insecure credentials', () => {
        expect(productOptionServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product tag client for the product gRPC address with insecure credentials', () => {
        expect(productTagServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product type client for the product gRPC address with insecure credentials', () => {
        expect(productTypeServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one product variant client for the product gRPC address with insecure credentials', () => {
        expect(productVariantServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.productGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it.each<[string, Newable<object>]>([
        ['IndexedProductServiceClient', IndexedProductServiceClient],
        ['ProductHttpController', ProductHttpController],
        ['ProductSearchHttpController', ProductSearchHttpController],
        ['ProductServiceClient', ProductServiceClient],
        ['ProductCategoryHttpController', ProductCategoryHttpController],
        ['ProductCategoryServiceClient', ProductCategoryServiceClient],
        ['ProductOptionHttpController', ProductOptionHttpController],
        ['ProductOptionServiceClient', ProductOptionServiceClient],
        ['ProductTagHttpController', ProductTagHttpController],
        ['ProductTagServiceClient', ProductTagServiceClient],
        ['ProductTypeHttpController', ProductTypeHttpController],
        ['ProductTypeServiceClient', ProductTypeServiceClient],
        ['ProductVariantHttpController', ProductVariantHttpController],
        ['ProductVariantServiceClient', ProductVariantServiceClient],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          expect(container.get(serviceIdentifier)).toBe(
            container.get(serviceIdentifier),
          );
        },
      );
    });
  });
});
