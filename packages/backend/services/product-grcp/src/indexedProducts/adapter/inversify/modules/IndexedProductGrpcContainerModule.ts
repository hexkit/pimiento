import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { IndexedProductGrpcService } from '../../grpc/services/IndexedProductGrpcService.js';

export class IndexedProductGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(IndexedProductGrpcService).toSelf().inSingletonScope();
    });
  }
}
