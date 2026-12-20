import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { FulfillmentGrpcEnvironmentService } from '../../../application/services/FulfillmentGrpcEnvironmentService.js';

export class FulfillmentGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options
        .bind(FulfillmentGrpcEnvironmentService)
        .toSelf()
        .inSingletonScope();
    });
  }
}
