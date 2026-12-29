import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddTaxClassEntityRefsCommandHandler } from '../../../application/handlers/AddTaxClassEntityRefsCommandHandler.js';
import { RemoveTaxClassEntityRefsCommandHandler } from '../../../application/handlers/RemoveTaxClassEntityRefsCommandHandler.js';
import { TaxClassEntityRefInputPort } from '../../../application/ports/TaxClassEntityRefInputPort.js';
import { taxClassEntityRefPersistenceOutputPortIdentifier } from '../../../application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import { TaxClassEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/TaxClassEntityRefPersistencePrismaAdapter.js';

export class TaxClassEntityRefContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(AddTaxClassEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(RemoveTaxClassEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(TaxClassEntityRefInputPort).toSelf().inSingletonScope();

      options
        .bind(taxClassEntityRefPersistenceOutputPortIdentifier)
        .to(TaxClassEntityRefPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
