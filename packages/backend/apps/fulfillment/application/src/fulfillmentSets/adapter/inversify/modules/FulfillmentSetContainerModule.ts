import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyFulfillmentSetCommandHandler } from '../../../application/handlers/CreateManyFulfillmentSetCommandHandler.js';
import { DeleteManyFulfillmentSetCommandHandler } from '../../../application/handlers/DeleteManyFulfillmentSetCommandHandler.js';
import { FulfillmentSetFindQueryHandler } from '../../../application/handlers/FulfillmentSetFindQueryHandler.js';
import { UpdateFulfillmentSetCommandHandler } from '../../../application/handlers/UpdateFulfillmentSetCommandHandler.js';
import { FulfillmentSetManagementInputPort } from '../../../application/ports/FulfillmentSetManagementInputPort.js';
import { fulfillmentSetPersistenceOutputPortIdentifier } from '../../../application/ports/FulfillmentSetPersistenceOutputPort.js';
import { FulfillmentSetPersistencePrismaAdapter } from '../../prisma/adapters/FulfillmentSetPersistencePrismaAdapter.js';

export class FulfillmentSetContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyFulfillmentSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyFulfillmentSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(FulfillmentSetFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateFulfillmentSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(FulfillmentSetManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(fulfillmentSetPersistenceOutputPortIdentifier)
        .to(FulfillmentSetPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
