import { credentials } from '@grpc/grpc-js';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';

export class StoreHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(StoreServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): StoreServiceClient =>
            new StoreServiceClient(
              httpEnvironmentService.get().storeGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(StoreHttpController).toSelf().inSingletonScope();
    });
  }
}
