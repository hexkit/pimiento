import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxClassGrpcService } from '../../grpc/services/TaxClassGrpcService.js';

export class TaxClassGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxClassGrpcService).toSelf().inSingletonScope();
    });
  }
}
