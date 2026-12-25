import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductCategoryGrpcService } from '../../grpc/services/ProductCategoryGrpcService.js';

export class ProductCategoryGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductCategoryGrpcService).toSelf().inSingletonScope();
    });
  }
}
