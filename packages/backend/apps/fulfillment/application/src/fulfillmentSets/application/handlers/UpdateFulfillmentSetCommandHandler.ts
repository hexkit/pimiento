import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StockLocationScopeService } from '../../../stockLocations/application/services/StockLocationScopeService.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { FulfillmentSetNotFoundError } from '../models/FulfillmentSetNotFoundError.js';
import { UpdateFulfillmentSetCommand } from '../models/UpdateFulfillmentSetCommand.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateFulfillmentSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateFulfillmentSetCommandHandler implements CqrsCommandHandler<UpdateFulfillmentSetCommand> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;
  readonly #stockLocationScopeService: StockLocationScopeService;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
    @inject(StockLocationScopeService)
    stockLocationScopeService: StockLocationScopeService,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
    this.#stockLocationScopeService = stockLocationScopeService;
  }

  public async handle(command: UpdateFulfillmentSetCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new FulfillmentSetNotFoundError();
    }

    if (command.stockLocationId !== undefined) {
      await this.#stockLocationScopeService.assertStockLocationsOfStores([
        {
          stockLocationId: command.stockLocationId,
          storeId: command.storeId,
        },
      ]);
    }

    await this.#fulfillmentSetPersistenceOutputPort.update(command);
  }
}
