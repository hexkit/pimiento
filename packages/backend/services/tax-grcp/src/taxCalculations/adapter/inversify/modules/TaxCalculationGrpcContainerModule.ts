import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxCalculationGrpcService } from '../../grpc/services/TaxCalculationGrpcService.js';

export class TaxCalculationGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxCalculationGrpcService).toSelf().inSingletonScope();
    });
  }
}
