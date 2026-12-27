import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxRequirementGrpcService } from '../../grpc/services/TaxRequirementGrpcService.js';

export class TaxRequirementGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxRequirementGrpcService).toSelf().inSingletonScope();
    });
  }
}
