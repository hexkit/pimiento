import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductVariantGrpcService } from '../../grpc/services/ProductVariantGrpcService.js';

export class ProductVariantGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductVariantGrpcService).toSelf().inSingletonScope();
    });
  }
}
