import { credentials } from '@grpc/grpc-js';
import {
  IndexedProductServiceClient,
  ProductServiceClient,
  ProductCategoryServiceClient,
  ProductOptionServiceClient,
  ProductTagServiceClient,
  ProductTypeServiceClient,
  ProductVariantServiceClient,
  PublishedProductServiceClient,
  PublishedProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { publishedProductGrpcClientOptions } from '../../grpc/data/publishedProductGrpcClientOptions.js';
import { ProductCategoryHttpController } from '../../http/controllers/ProductCategoryHttpController.js';
import { ProductHttpController } from '../../http/controllers/ProductHttpController.js';
import { ProductOptionHttpController } from '../../http/controllers/ProductOptionHttpController.js';
import { ProductSearchHttpController } from '../../http/controllers/ProductSearchHttpController.js';
import { ProductTagHttpController } from '../../http/controllers/ProductTagHttpController.js';
import { ProductTypeHttpController } from '../../http/controllers/ProductTypeHttpController.js';
import { ProductVariantHttpController } from '../../http/controllers/ProductVariantHttpController.js';
import { PublishedProductHttpController } from '../../http/controllers/PublishedProductHttpController.js';
import { PublishedProductVariantHttpController } from '../../http/controllers/PublishedProductVariantHttpController.js';

export class ProductHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(IndexedProductServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): IndexedProductServiceClient =>
            new IndexedProductServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductServiceClient =>
            new ProductServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductCategoryServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductCategoryServiceClient =>
            new ProductCategoryServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductOptionServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductOptionServiceClient =>
            new ProductOptionServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductTagServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductTagServiceClient =>
            new ProductTagServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductTypeServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductTypeServiceClient =>
            new ProductTypeServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ProductVariantServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ProductVariantServiceClient =>
            new ProductVariantServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(PublishedProductServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): PublishedProductServiceClient =>
            new PublishedProductServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
              publishedProductGrpcClientOptions,
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(PublishedProductVariantServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): PublishedProductVariantServiceClient =>
            new PublishedProductVariantServiceClient(
              httpEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
              publishedProductGrpcClientOptions,
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(ProductHttpController).toSelf().inSingletonScope();
      options.bind(ProductCategoryHttpController).toSelf().inSingletonScope();
      options.bind(ProductOptionHttpController).toSelf().inSingletonScope();
      options.bind(ProductSearchHttpController).toSelf().inSingletonScope();
      options.bind(ProductTagHttpController).toSelf().inSingletonScope();
      options.bind(ProductTypeHttpController).toSelf().inSingletonScope();
      options.bind(ProductVariantHttpController).toSelf().inSingletonScope();
      options.bind(PublishedProductHttpController).toSelf().inSingletonScope();
      options
        .bind(PublishedProductVariantHttpController)
        .toSelf()
        .inSingletonScope();
    });
  }
}
