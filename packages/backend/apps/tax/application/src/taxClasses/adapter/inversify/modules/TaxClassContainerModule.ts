import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyTaxClassCommandHandler } from '../../../application/handlers/CreateManyTaxClassCommandHandler.js';
import { DeleteManyTaxClassCommandHandler } from '../../../application/handlers/DeleteManyTaxClassCommandHandler.js';
import { TaxClassFindQueryHandler } from '../../../application/handlers/TaxClassFindQueryHandler.js';
import { UpdateTaxClassCommandHandler } from '../../../application/handlers/UpdateTaxClassCommandHandler.js';
import { TaxClassManagementInputPort } from '../../../application/ports/TaxClassManagementInputPort.js';
import { taxClassPersistenceOutputPortIdentifier } from '../../../application/ports/TaxClassPersistenceOutputPort.js';
import { TaxClassPersistencePrismaAdapter } from '../../prisma/adapters/TaxClassPersistencePrismaAdapter.js';

export class TaxClassContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyTaxClassCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyTaxClassCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(TaxClassFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateTaxClassCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxClassManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(taxClassPersistenceOutputPortIdentifier)
        .to(TaxClassPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
