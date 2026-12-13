import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UserGrpcService } from '../../grpc/services/UserGrpcService.js';

export class UserGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserGrpcService).toSelf().inSingletonScope();
    });
  }
}
