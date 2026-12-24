import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyPriceRegionCommandHandler } from '../../../application/handlers/CreateManyPriceRegionCommandHandler.js';
import { DeleteManyPriceRegionCommandHandler } from '../../../application/handlers/DeleteManyPriceRegionCommandHandler.js';
import { PriceRegionCountryFindQueryHandler } from '../../../application/handlers/PriceRegionCountryFindQueryHandler.js';
import { PriceRegionFindQueryHandler } from '../../../application/handlers/PriceRegionFindQueryHandler.js';
import { UpdatePriceRegionCommandHandler } from '../../../application/handlers/UpdatePriceRegionCommandHandler.js';
import { PriceRegionCountryManagementInputPort } from '../../../application/ports/PriceRegionCountryManagementInputPort.js';
import { priceRegionCountryPersistenceOutputPortIdentifier } from '../../../application/ports/PriceRegionCountryPersistenceOutputPort.js';
import { PriceRegionManagementInputPort } from '../../../application/ports/PriceRegionManagementInputPort.js';
import { priceRegionPersistenceOutputPortIdentifier } from '../../../application/ports/PriceRegionPersistenceOutputPort.js';
import { PriceRegionCountryPersistencePrismaAdapter } from '../../prisma/adapters/PriceRegionCountryPersistencePrismaAdapter.js';
import { PriceRegionPersistencePrismaAdapter } from '../../prisma/adapters/PriceRegionPersistencePrismaAdapter.js';

export class PriceRegionContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyPriceRegionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyPriceRegionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(PriceRegionCountryFindQueryHandler)
        .toSelf()
        .inSingletonScope();
      options.bind(PriceRegionFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdatePriceRegionCommandHandler).toSelf().inSingletonScope();

      options
        .bind(PriceRegionCountryManagementInputPort)
        .toSelf()
        .inSingletonScope();
      options.bind(PriceRegionManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(priceRegionCountryPersistenceOutputPortIdentifier)
        .to(PriceRegionCountryPersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(priceRegionPersistenceOutputPortIdentifier)
        .to(PriceRegionPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
