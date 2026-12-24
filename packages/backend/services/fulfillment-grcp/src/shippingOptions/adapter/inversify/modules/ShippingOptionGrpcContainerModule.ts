import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ShippingOptionGrpcService } from '../../grpc/services/ShippingOptionGrpcService.js';

export class ShippingOptionGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ShippingOptionGrpcService).toSelf().inSingletonScope();
    });
  }
}
