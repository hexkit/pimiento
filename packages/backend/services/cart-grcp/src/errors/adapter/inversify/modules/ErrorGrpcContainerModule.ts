import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CartGrpcErrorFilter } from '../../grpc/filters/CartGrpcErrorFilter.js';

export class ErrorGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CartGrpcErrorFilter).toSelf().inSingletonScope();
    });
  }
}
