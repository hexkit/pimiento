import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyTaxRuleCommandHandler } from '../../../application/handlers/CreateManyTaxRuleCommandHandler.js';
import { DeleteManyTaxRuleCommandHandler } from '../../../application/handlers/DeleteManyTaxRuleCommandHandler.js';
import { TaxRuleFindQueryHandler } from '../../../application/handlers/TaxRuleFindQueryHandler.js';
import { UpdateTaxRuleCommandHandler } from '../../../application/handlers/UpdateTaxRuleCommandHandler.js';
import { TaxRuleManagementInputPort } from '../../../application/ports/TaxRuleManagementInputPort.js';
import { taxRulePersistenceOutputPortIdentifier } from '../../../application/ports/TaxRulePersistenceOutputPort.js';
import { TaxRulePersistencePrismaAdapter } from '../../prisma/adapters/TaxRulePersistencePrismaAdapter.js';

export class TaxRuleContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CreateManyTaxRuleCommandHandler).toSelf().inSingletonScope();

      options.bind(DeleteManyTaxRuleCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxRuleFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateTaxRuleCommandHandler).toSelf().inSingletonScope();

      options.bind(TaxRuleManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(taxRulePersistenceOutputPortIdentifier)
        .to(TaxRulePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
