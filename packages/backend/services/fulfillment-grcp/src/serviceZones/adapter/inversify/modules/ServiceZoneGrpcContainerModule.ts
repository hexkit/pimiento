import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ServiceZoneGrpcErrorFilter } from '../../grpc/filters/ServiceZoneGrpcErrorFilter.js';
import { ServiceZoneGrpcService } from '../../grpc/services/ServiceZoneGrpcService.js';

export class ServiceZoneGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ServiceZoneGrpcErrorFilter).toSelf().inSingletonScope();

      options.bind(ServiceZoneGrpcService).toSelf().inSingletonScope();
    });
  }
}
