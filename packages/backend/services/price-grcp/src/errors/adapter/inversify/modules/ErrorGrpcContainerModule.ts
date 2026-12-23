import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceGrpcErrorFilter } from '../../grpc/filters/PriceGrpcErrorFilter.js';

export class ErrorGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PriceGrpcErrorFilter).toSelf().inSingletonScope();
    });
  }
}
