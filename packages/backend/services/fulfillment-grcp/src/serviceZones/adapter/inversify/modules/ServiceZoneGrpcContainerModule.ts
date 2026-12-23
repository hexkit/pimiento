import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { GeoZoneGrpcService } from '../../grpc/services/GeoZoneGrpcService.js';
import { ServiceZoneGrpcService } from '../../grpc/services/ServiceZoneGrpcService.js';

export class ServiceZoneGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(GeoZoneGrpcService).toSelf().inSingletonScope();
      options.bind(ServiceZoneGrpcService).toSelf().inSingletonScope();
    });
  }
}
