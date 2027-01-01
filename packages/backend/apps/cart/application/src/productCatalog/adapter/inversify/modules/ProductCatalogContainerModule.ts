import { credentials } from '@grpc/grpc-js';
import {
  ProductServiceClient,
  ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { productCatalogOutputPortIdentifier } from '../../../application/ports/ProductCatalogOutputPort.js';
import { CatalogItemFinder } from '../../../application/services/CatalogItemFinder.js';
import { ProductCatalogEnvironmentService } from '../../../application/services/ProductCatalogEnvironmentService.js';
import { ProductCatalogGrpcAdapter } from '../../grpc/adapters/ProductCatalogGrpcAdapter.js';

export class ProductCatalogContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(ProductCatalogEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ProductServiceClient)
        .toResolvedValue(
          (
            productCatalogEnvironmentService: ProductCatalogEnvironmentService,
          ): ProductServiceClient =>
            new ProductServiceClient(
              productCatalogEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [ProductCatalogEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((productServiceClient: ProductServiceClient): void => {
          productServiceClient.close();
        });

      options
        .bind(ProductVariantServiceClient)
        .toResolvedValue(
          (
            productCatalogEnvironmentService: ProductCatalogEnvironmentService,
          ): ProductVariantServiceClient =>
            new ProductVariantServiceClient(
              productCatalogEnvironmentService.get().productGrpcAddress,
              credentials.createInsecure(),
            ),
          [ProductCatalogEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (productVariantServiceClient: ProductVariantServiceClient): void => {
            productVariantServiceClient.close();
          },
        );

      options
        .bind(productCatalogOutputPortIdentifier)
        .to(ProductCatalogGrpcAdapter)
        .inSingletonScope();

      options.bind(CatalogItemFinder).toSelf().inSingletonScope();
    });
  }
}
