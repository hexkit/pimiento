import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ShippingProfileGrpcService } from '../../grpc/services/ShippingProfileGrpcService.js';

export class ShippingProfileGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ShippingProfileGrpcService).toSelf().inSingletonScope();
    });
  }
}
