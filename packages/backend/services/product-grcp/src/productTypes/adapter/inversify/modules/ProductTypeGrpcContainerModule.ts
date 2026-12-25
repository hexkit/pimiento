import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductTypeGrpcService } from '../../grpc/services/ProductTypeGrpcService.js';

export class ProductTypeGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductTypeGrpcService).toSelf().inSingletonScope();
    });
  }
}
