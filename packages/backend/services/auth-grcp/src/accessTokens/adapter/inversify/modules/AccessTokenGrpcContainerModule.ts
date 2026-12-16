import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AccessTokenGrpcService } from '../../grpc/services/AccessTokenGrpcService.js';

export class AccessTokenGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AccessTokenGrpcService).toSelf().inSingletonScope();
    });
  }
}
