import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyCurrencyCommandHandler } from '../../../application/handlers/CreateManyCurrencyCommandHandler.js';
import { CurrencyCodeFindQueryHandler } from '../../../application/handlers/CurrencyCodeFindQueryHandler.js';
import { CurrencyFindByIdQueryHandler } from '../../../application/handlers/CurrencyFindByIdQueryHandler.js';
import { DeleteCurrencyCommandHandler } from '../../../application/handlers/DeleteCurrencyCommandHandler.js';
import { UpdateCurrencyCommandHandler } from '../../../application/handlers/UpdateCurrencyCommandHandler.js';
import { CurrencyManagementInputPort } from '../../../application/ports/CurrencyManagementInputPort.js';
import { currencyPersistenceOutputPortIdentifier } from '../../../application/ports/CurrencyPersistenceOutputPort.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { CurrencyPersistencePrismaAdapter } from '../../prisma/adapters/CurrencyPersistencePrismaAdapter.js';

export class CurrencyContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyCurrencyCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(CurrencyCodeFindQueryHandler).toSelf().inSingletonScope();

      options.bind(CurrencyFindByIdQueryHandler).toSelf().inSingletonScope();

      options.bind(DeleteCurrencyCommandHandler).toSelf().inSingletonScope();

      options.bind(UpdateCurrencyCommandHandler).toSelf().inSingletonScope();

      options.bind(CurrencyManagementInputPort).toSelf().inSingletonScope();

      options.bind(UuidV4Generator).toSelf().inSingletonScope();

      options
        .bind(currencyPersistenceOutputPortIdentifier)
        .to(CurrencyPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
