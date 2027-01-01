import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PublishedProductGrpcService } from '../../grpc/services/PublishedProductGrpcService.js';
import { PublishedProductVariantGrpcService } from '../../grpc/services/PublishedProductVariantGrpcService.js';

export class PublishedProductGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PublishedProductGrpcService).toSelf().inSingletonScope();

      options
        .bind(PublishedProductVariantGrpcService)
        .toSelf()
        .inSingletonScope();
    });
  }
}
