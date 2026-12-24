import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/PriceGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { PriceGrpcEnvironmentService } from '../../../application/services/PriceGrpcEnvironmentService.js';

export class PriceGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(PriceGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(PriceGrpcEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
