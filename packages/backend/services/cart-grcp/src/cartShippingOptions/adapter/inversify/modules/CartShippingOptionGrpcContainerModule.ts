import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CartShippingOptionGrpcService } from '../../grpc/services/CartShippingOptionGrpcService.js';

export class CartShippingOptionGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CartShippingOptionGrpcService).toSelf().inSingletonScope();
    });
  }
}
