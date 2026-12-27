import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxRuleGrpcService } from '../../grpc/services/TaxRuleGrpcService.js';

export class TaxRuleGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxRuleGrpcService).toSelf().inSingletonScope();
    });
  }
}
