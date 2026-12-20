import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddStoreManagerCommandHandler } from '../../../application/handlers/AddStoreManagerCommandHandler.js';
import { RemoveStoreManagerCommandHandler } from '../../../application/handlers/RemoveStoreManagerCommandHandler.js';
import { StoreManagerListQueryHandler } from '../../../application/handlers/StoreManagerListQueryHandler.js';
import { StoreManagerManagementInputPort } from '../../../application/ports/StoreManagerManagementInputPort.js';
import { storeManagerPersistenceOutputPortIdentifier } from '../../../application/ports/StoreManagerPersistenceOutputPort.js';
import { ExistingStoreIdResolver } from '../../../application/services/ExistingStoreIdResolver.js';
import { StoreManagerPersistencePrismaAdapter } from '../../prisma/adapters/StoreManagerPersistencePrismaAdapter.js';

export class StoreManagerContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AddStoreManagerCommandHandler).toSelf().inSingletonScope();

      options
        .bind(RemoveStoreManagerCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(StoreManagerListQueryHandler).toSelf().inSingletonScope();

      options.bind(StoreManagerManagementInputPort).toSelf().inSingletonScope();

      options.bind(ExistingStoreIdResolver).toSelf().inSingletonScope();

      options
        .bind(storeManagerPersistenceOutputPortIdentifier)
        .to(StoreManagerPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
