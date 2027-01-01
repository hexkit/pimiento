import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StockLocationGrpcService } from '../../grpc/services/StockLocationGrpcService.js';

export class StockLocationGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(StockLocationGrpcService).toSelf().inSingletonScope();
    });
  }
}
