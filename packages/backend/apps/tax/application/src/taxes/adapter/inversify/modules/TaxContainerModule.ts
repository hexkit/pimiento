import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyTaxCommandHandler } from '../../../application/handlers/CreateManyTaxCommandHandler.js';
import { DeleteManyTaxCommandHandler } from '../../../application/handlers/DeleteManyTaxCommandHandler.js';
import { TaxFindQueryHandler } from '../../../application/handlers/TaxFindQueryHandler.js';
import { UpdateTaxCommandHandler } from '../../../application/handlers/UpdateTaxCommandHandler.js';
import { TaxManagementInputPort } from '../../../application/ports/TaxManagementInputPort.js';
import { taxPersistenceOutputPortIdentifier } from '../../../application/ports/TaxPersistenceOutputPort.js';
import { TaxReferenceChecker } from '../../../application/services/TaxReferenceChecker.js';
import { TaxPersistencePrismaAdapter } from '../../prisma/adapters/TaxPersistencePrismaAdapter.js';

export class TaxContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CreateManyTaxCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxReferenceChecker).toSelf().inSingletonScope();

      options.bind(DeleteManyTaxCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateTaxCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(taxPersistenceOutputPortIdentifier)
        .to(TaxPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
