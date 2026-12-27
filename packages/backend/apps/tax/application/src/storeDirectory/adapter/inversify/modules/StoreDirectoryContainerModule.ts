import { credentials } from '@grpc/grpc-js';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { storeDirectoryOutputPortIdentifier } from '../../../application/ports/StoreDirectoryOutputPort.js';
import { StoreDirectoryEnvironmentService } from '../../../application/services/StoreDirectoryEnvironmentService.js';
import { StoreReferenceResolver } from '../../../application/services/StoreReferenceResolver.js';
import { StoreDirectoryGrpcAdapter } from '../../grpc/adapters/StoreDirectoryGrpcAdapter.js';

export class StoreDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(StoreDirectoryEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(StoreServiceClient)
        .toResolvedValue(
          (
            storeDirectoryEnvironmentService: StoreDirectoryEnvironmentService,
          ): StoreServiceClient =>
            new StoreServiceClient(
              storeDirectoryEnvironmentService.get().storeGrpcAddress,
              credentials.createInsecure(),
            ),
          [StoreDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((storeServiceClient: StoreServiceClient): void => {
          storeServiceClient.close();
        });

      options
        .bind(storeDirectoryOutputPortIdentifier)
        .to(StoreDirectoryGrpcAdapter)
        .inSingletonScope();

      options.bind(StoreReferenceResolver).toSelf().inSingletonScope();
    });
  }
}
