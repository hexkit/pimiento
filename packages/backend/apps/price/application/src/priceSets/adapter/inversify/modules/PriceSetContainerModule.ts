import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyPriceSetCommandHandler } from '../../../application/handlers/CreateManyPriceSetCommandHandler.js';
import { PriceSetFindQueryHandler } from '../../../application/handlers/PriceSetFindQueryHandler.js';
import { PriceSetManagementInputPort } from '../../../application/ports/PriceSetManagementInputPort.js';
import { priceSetPersistenceOutputPortIdentifier } from '../../../application/ports/PriceSetPersistenceOutputPort.js';
import { PriceSetPersistencePrismaAdapter } from '../../prisma/adapters/PriceSetPersistencePrismaAdapter.js';

export class PriceSetContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyPriceSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(PriceSetFindQueryHandler).toSelf().inSingletonScope();

      options.bind(PriceSetManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(priceSetPersistenceOutputPortIdentifier)
        .to(PriceSetPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
