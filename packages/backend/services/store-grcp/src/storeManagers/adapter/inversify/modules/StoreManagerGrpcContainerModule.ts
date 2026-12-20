import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StoreManagerGrpcService } from '../../grpc/services/StoreManagerGrpcService.js';

export class StoreManagerGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(StoreManagerGrpcService).toSelf().inSingletonScope();
    });
  }
}
