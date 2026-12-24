import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyPriceSetCommandHandler } from '../../../application/handlers/CreateManyPriceSetCommandHandler.js';
import { DeleteManyPriceSetCommandHandler } from '../../../application/handlers/DeleteManyPriceSetCommandHandler.js';
import { PriceFindQueryHandler } from '../../../application/handlers/PriceFindQueryHandler.js';
import { PriceSetFindQueryHandler } from '../../../application/handlers/PriceSetFindQueryHandler.js';
import { UpdatePriceSetCommandHandler } from '../../../application/handlers/UpdatePriceSetCommandHandler.js';
import { PriceManagementInputPort } from '../../../application/ports/PriceManagementInputPort.js';
import { pricePersistenceOutputPortIdentifier } from '../../../application/ports/PricePersistenceOutputPort.js';
import { PriceSetManagementInputPort } from '../../../application/ports/PriceSetManagementInputPort.js';
import { priceSetPersistenceOutputPortIdentifier } from '../../../application/ports/PriceSetPersistenceOutputPort.js';
import { PricePersistencePrismaAdapter } from '../../prisma/adapters/PricePersistencePrismaAdapter.js';
import { PriceSetPersistencePrismaAdapter } from '../../prisma/adapters/PriceSetPersistencePrismaAdapter.js';

export class PriceSetContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyPriceSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyPriceSetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(PriceFindQueryHandler).toSelf().inSingletonScope();
      options.bind(PriceSetFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdatePriceSetCommandHandler).toSelf().inSingletonScope();

      options.bind(PriceManagementInputPort).toSelf().inSingletonScope();
      options.bind(PriceSetManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(pricePersistenceOutputPortIdentifier)
        .to(PricePersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(priceSetPersistenceOutputPortIdentifier)
        .to(PriceSetPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
