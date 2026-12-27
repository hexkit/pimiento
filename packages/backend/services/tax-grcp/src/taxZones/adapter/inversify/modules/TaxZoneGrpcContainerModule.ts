import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxZoneGrpcService } from '../../grpc/services/TaxZoneGrpcService.js';

export class TaxZoneGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxZoneGrpcService).toSelf().inSingletonScope();
    });
  }
}
