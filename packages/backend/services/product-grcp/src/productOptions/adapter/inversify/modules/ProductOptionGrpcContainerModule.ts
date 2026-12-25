import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductOptionGrpcService } from '../../grpc/services/ProductOptionGrpcService.js';

export class ProductOptionGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductOptionGrpcService).toSelf().inSingletonScope();
    });
  }
}
