import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/TaxGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { TaxGrpcEnvironmentService } from '../../../application/services/TaxGrpcEnvironmentService.js';

export class TaxGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(TaxGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(TaxGrpcEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
