import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyStockLocationCommandHandler } from '../../../application/handlers/CreateManyStockLocationCommandHandler.js';
import { DeleteManyStockLocationCommandHandler } from '../../../application/handlers/DeleteManyStockLocationCommandHandler.js';
import { StockLocationFindQueryHandler } from '../../../application/handlers/StockLocationFindQueryHandler.js';
import { UpdateStockLocationCommandHandler } from '../../../application/handlers/UpdateStockLocationCommandHandler.js';
import { StockLocationManagementInputPort } from '../../../application/ports/StockLocationManagementInputPort.js';
import { stockLocationPersistenceOutputPortIdentifier } from '../../../application/ports/StockLocationPersistenceOutputPort.js';
import { StockLocationScopeService } from '../../../application/services/StockLocationScopeService.js';
import { StockLocationPersistencePrismaAdapter } from '../../prisma/adapters/StockLocationPersistencePrismaAdapter.js';

export class StockLocationContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyStockLocationCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyStockLocationCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(StockLocationFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateStockLocationCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(StockLocationManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(stockLocationPersistenceOutputPortIdentifier)
        .to(StockLocationPersistencePrismaAdapter)
        .inSingletonScope();

      options.bind(StockLocationScopeService).toSelf().inSingletonScope();
    });
  }
}
