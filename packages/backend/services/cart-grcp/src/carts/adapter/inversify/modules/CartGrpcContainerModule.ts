import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CartGrpcService } from '../../grpc/services/CartGrpcService.js';

export class CartGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CartGrpcService).toSelf().inSingletonScope();
    });
  }
}
