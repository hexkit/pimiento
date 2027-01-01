import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyStockLocationCommand } from '../models/DeleteManyStockLocationCommand.js';
import { type StockLocationReference } from '../models/StockLocationReference.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../ports/StockLocationPersistenceOutputPort.js';
import { StockLocationScopeService } from '../services/StockLocationScopeService.js';

@CommandHandler({
  command: DeleteManyStockLocationCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyStockLocationCommandHandler implements CqrsCommandHandler<DeleteManyStockLocationCommand> {
  readonly #stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort;
  readonly #stockLocationScopeService: StockLocationScopeService;

  constructor(
    @inject(stockLocationPersistenceOutputPortIdentifier)
    stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort,
    @inject(StockLocationScopeService)
    stockLocationScopeService: StockLocationScopeService,
  ) {
    this.#stockLocationPersistenceOutputPort =
      stockLocationPersistenceOutputPort;
    this.#stockLocationScopeService = stockLocationScopeService;
  }

  public async handle(command: DeleteManyStockLocationCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#stockLocationScopeService.assertStockLocationsOfStores(
      command.ids.map((stockLocationId: string): StockLocationReference => ({
        stockLocationId,
        storeId: command.storeId,
      })),
    );

    await this.#stockLocationPersistenceOutputPort.deleteMany(command);
  }
}
