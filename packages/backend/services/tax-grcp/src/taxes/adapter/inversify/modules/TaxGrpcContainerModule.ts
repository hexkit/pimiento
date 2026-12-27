import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxGrpcService } from '../../grpc/services/TaxGrpcService.js';

export class TaxGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxGrpcService).toSelf().inSingletonScope();
    });
  }
}
