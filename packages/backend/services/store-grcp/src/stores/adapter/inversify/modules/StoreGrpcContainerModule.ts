import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StoreGrpcErrorFilter } from '../../grpc/filters/StoreGrpcErrorFilter.js';
import { StoreGrpcService } from '../../grpc/services/StoreGrpcService.js';

export class StoreGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(StoreGrpcErrorFilter).toSelf().inSingletonScope();

      options.bind(StoreGrpcService).toSelf().inSingletonScope();
    });
  }
}
