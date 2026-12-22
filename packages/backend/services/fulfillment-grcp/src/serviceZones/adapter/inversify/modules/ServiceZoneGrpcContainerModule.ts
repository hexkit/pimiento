import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ServiceZoneGrpcService } from '../../grpc/services/ServiceZoneGrpcService.js';

export class ServiceZoneGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ServiceZoneGrpcService).toSelf().inSingletonScope();
    });
  }
}
