import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductGrpcEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/ProductGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { ProductGrpcEnvironmentService } from '../../../application/services/ProductGrpcEnvironmentService.js';

export class ProductGrpcEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(ProductGrpcEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductGrpcEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
