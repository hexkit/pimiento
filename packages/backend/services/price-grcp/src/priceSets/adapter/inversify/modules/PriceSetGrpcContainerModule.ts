import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceGrpcService } from '../../grpc/services/PriceGrpcService.js';
import { PriceSetGrpcService } from '../../grpc/services/PriceSetGrpcService.js';

export class PriceSetGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PriceGrpcService).toSelf().inSingletonScope();
      options.bind(PriceSetGrpcService).toSelf().inSingletonScope();
    });
  }
}
