import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductTagGrpcService } from '../../grpc/services/ProductTagGrpcService.js';

export class ProductTagGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductTagGrpcService).toSelf().inSingletonScope();
    });
  }
}
