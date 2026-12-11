import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CurrencyGrpcService } from '../../grpc/services/CurrencyGrpcService.js';

export class CurrencyGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CurrencyGrpcService).toSelf().inSingletonScope();
    });
  }
}
