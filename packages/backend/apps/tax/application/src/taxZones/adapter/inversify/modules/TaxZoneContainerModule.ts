import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyTaxZoneCommandHandler } from '../../../application/handlers/CreateManyTaxZoneCommandHandler.js';
import { DeleteManyTaxZoneCommandHandler } from '../../../application/handlers/DeleteManyTaxZoneCommandHandler.js';
import { TaxZoneFindQueryHandler } from '../../../application/handlers/TaxZoneFindQueryHandler.js';
import { UpdateTaxZoneCommandHandler } from '../../../application/handlers/UpdateTaxZoneCommandHandler.js';
import { TaxZoneManagementInputPort } from '../../../application/ports/TaxZoneManagementInputPort.js';
import { taxZonePersistenceOutputPortIdentifier } from '../../../application/ports/TaxZonePersistenceOutputPort.js';
import { TaxZonePersistencePrismaAdapter } from '../../prisma/adapters/TaxZonePersistencePrismaAdapter.js';

export class TaxZoneContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CreateManyTaxZoneCommandHandler).toSelf().inSingletonScope();

      options.bind(DeleteManyTaxZoneCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxZoneFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateTaxZoneCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxZoneManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(taxZonePersistenceOutputPortIdentifier)
        .to(TaxZonePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
