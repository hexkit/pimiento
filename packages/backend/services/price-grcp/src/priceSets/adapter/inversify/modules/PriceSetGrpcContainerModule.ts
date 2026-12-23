import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceSetGrpcService } from '../../grpc/services/PriceSetGrpcService.js';

export class PriceSetGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PriceSetGrpcService).toSelf().inSingletonScope();
    });
  }
}
