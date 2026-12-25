import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductGrpcService } from '../../grpc/services/ProductGrpcService.js';

export class ProductGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductGrpcService).toSelf().inSingletonScope();
    });
  }
}
