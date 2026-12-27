import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxGrpcErrorFilter } from '../../grpc/filters/TaxGrpcErrorFilter.js';

export class ErrorGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxGrpcErrorFilter).toSelf().inSingletonScope();
    });
  }
}
