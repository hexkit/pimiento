import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StoreGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/StoreGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { StoreGrpcEnvironmentService } from '../../../application/services/StoreGrpcEnvironmentService.js';

export class StoreGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(StoreGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(StoreGrpcEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
