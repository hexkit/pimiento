import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyTaxRequirementCommandHandler } from '../../../application/handlers/CreateManyTaxRequirementCommandHandler.js';
import { DeleteManyTaxRequirementCommandHandler } from '../../../application/handlers/DeleteManyTaxRequirementCommandHandler.js';
import { TaxRequirementFindQueryHandler } from '../../../application/handlers/TaxRequirementFindQueryHandler.js';
import { UpdateTaxRequirementCommandHandler } from '../../../application/handlers/UpdateTaxRequirementCommandHandler.js';
import { TaxRequirementManagementInputPort } from '../../../application/ports/TaxRequirementManagementInputPort.js';
import { taxRequirementPersistenceOutputPortIdentifier } from '../../../application/ports/TaxRequirementPersistenceOutputPort.js';
import { TaxRequirementPersistencePrismaAdapter } from '../../prisma/adapters/TaxRequirementPersistencePrismaAdapter.js';

export class TaxRequirementContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyTaxRequirementCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyTaxRequirementCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(TaxRequirementFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateTaxRequirementCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(TaxRequirementManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(taxRequirementPersistenceOutputPortIdentifier)
        .to(TaxRequirementPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
