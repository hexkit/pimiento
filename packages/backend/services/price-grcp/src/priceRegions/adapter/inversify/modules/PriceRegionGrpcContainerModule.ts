import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceRegionCountryGrpcService } from '../../grpc/services/PriceRegionCountryGrpcService.js';
import { PriceRegionGrpcService } from '../../grpc/services/PriceRegionGrpcService.js';

export class PriceRegionGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PriceRegionCountryGrpcService).toSelf().inSingletonScope();
      options.bind(PriceRegionGrpcService).toSelf().inSingletonScope();
    });
  }
}
