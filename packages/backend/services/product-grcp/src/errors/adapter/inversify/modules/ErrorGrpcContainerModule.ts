import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductGrpcErrorFilter } from '../../grpc/filters/ProductGrpcErrorFilter.js';

export class ErrorGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductGrpcErrorFilter).toSelf().inSingletonScope();
    });
  }
}
