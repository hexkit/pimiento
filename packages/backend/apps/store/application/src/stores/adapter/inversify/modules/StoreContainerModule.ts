import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateStoreCommandHandler } from '../../../application/handlers/CreateStoreCommandHandler.js';
import { DeleteStoreCommandHandler } from '../../../application/handlers/DeleteStoreCommandHandler.js';
import { StoreFindQueryHandler } from '../../../application/handlers/StoreFindQueryHandler.js';
import { UpdateStoreCommandHandler } from '../../../application/handlers/UpdateStoreCommandHandler.js';
import { storeEventOutputPortIdentifier } from '../../../application/ports/StoreEventOutputPort.js';
import { StoreManagementInputPort } from '../../../application/ports/StoreManagementInputPort.js';
import { storePersistenceOutputPortIdentifier } from '../../../application/ports/StorePersistenceOutputPort.js';
import { StoreFindQueryValidator } from '../../../application/services/StoreFindQueryValidator.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { StoreEventCqrsAdapter } from '../../cqrs/adapters/StoreEventCqrsAdapter.js';
import { StorePersistencePrismaAdapter } from '../../prisma/adapters/StorePersistencePrismaAdapter.js';

export class StoreContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CreateStoreCommandHandler).toSelf().inSingletonScope();

      options.bind(UpdateStoreCommandHandler).toSelf().inSingletonScope();

      options.bind(DeleteStoreCommandHandler).toSelf().inSingletonScope();

      options.bind(StoreFindQueryHandler).toSelf().inSingletonScope();

      options.bind(StoreFindQueryValidator).toSelf().inSingletonScope();

      options.bind(StoreManagementInputPort).toSelf().inSingletonScope();

      options.bind(UuidV4Generator).toSelf().inSingletonScope();

      options
        .bind(storeEventOutputPortIdentifier)
        .to(StoreEventCqrsAdapter)
        .inSingletonScope();

      options
        .bind(storePersistenceOutputPortIdentifier)
        .to(StorePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
