import { credentials } from '@grpc/grpc-js';
import {
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';
import { StoreManagerHttpController } from '../../http/controllers/StoreManagerHttpController.js';
import { AnyStoreManagerOrAdminUserGuard } from '../../http/guards/AnyStoreManagerOrAdminUserGuard.js';
import { StoreManagerOrAdminUserGuard } from '../../http/guards/StoreManagerOrAdminUserGuard.js';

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

      options
        .bind(StoreManagerServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): StoreManagerServiceClient =>
            new StoreManagerServiceClient(
              httpEnvironmentService.get().storeGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(StoreHttpController).toSelf().inSingletonScope();
      options.bind(StoreManagerHttpController).toSelf().inSingletonScope();
      options.bind(AnyStoreManagerOrAdminUserGuard).toSelf().inSingletonScope();
      options.bind(StoreManagerOrAdminUserGuard).toSelf().inSingletonScope();
    });
  }
}
