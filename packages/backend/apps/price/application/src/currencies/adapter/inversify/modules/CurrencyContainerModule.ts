import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyCurrencyCommandHandler } from '../../../application/handlers/CreateManyCurrencyCommandHandler.js';
import { CurrencyFindQueryHandler } from '../../../application/handlers/CurrencyFindQueryHandler.js';
import { DeleteCurrencyCommandHandler } from '../../../application/handlers/DeleteCurrencyCommandHandler.js';
import { UpdateCurrencyCommandHandler } from '../../../application/handlers/UpdateCurrencyCommandHandler.js';
import { CurrencyManagementInputPort } from '../../../application/ports/CurrencyManagementInputPort.js';
import { currencyPersistenceOutputPortIdentifier } from '../../../application/ports/CurrencyPersistenceOutputPort.js';
import { CurrencyPersistencePrismaAdapter } from '../../prisma/adapters/CurrencyPersistencePrismaAdapter.js';

export class CurrencyContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyCurrencyCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(CurrencyFindQueryHandler).toSelf().inSingletonScope();

      options.bind(DeleteCurrencyCommandHandler).toSelf().inSingletonScope();

      options.bind(UpdateCurrencyCommandHandler).toSelf().inSingletonScope();

      options.bind(CurrencyManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(currencyPersistenceOutputPortIdentifier)
        .to(CurrencyPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
