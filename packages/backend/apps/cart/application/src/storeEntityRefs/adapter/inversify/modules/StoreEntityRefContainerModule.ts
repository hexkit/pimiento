import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddStoreEntityRefsCommandHandler } from '../../../application/handlers/AddStoreEntityRefsCommandHandler.js';
import { RemoveStoreEntityRefsCommandHandler } from '../../../application/handlers/RemoveStoreEntityRefsCommandHandler.js';
import { StoreEntityRefInputPort } from '../../../application/ports/StoreEntityRefInputPort.js';
import { storeEntityRefPersistenceOutputPortIdentifier } from '../../../application/ports/StoreEntityRefPersistenceOutputPort.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';

export class StoreEntityRefContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(AddStoreEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(RemoveStoreEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(StoreEntityRefInputPort).toSelf().inSingletonScope();

      options
        .bind(storeEntityRefPersistenceOutputPortIdentifier)
        .to(StoreEntityRefPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
