import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CartGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/CartGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { CartGrpcEnvironmentService } from '../../../application/services/CartGrpcEnvironmentService.js';

export class CartGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CartGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(CartGrpcEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
