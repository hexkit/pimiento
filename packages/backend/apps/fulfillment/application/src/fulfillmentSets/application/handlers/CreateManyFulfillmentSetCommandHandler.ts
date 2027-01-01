import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StockLocationScopeService } from '../../../stockLocations/application/services/StockLocationScopeService.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { type CreateFulfillmentSetCommand } from '../models/CreateFulfillmentSetCommand.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyFulfillmentSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyFulfillmentSetCommandHandler implements CqrsCommandHandler<CreateManyFulfillmentSetCommand> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;
  readonly #stockLocationScopeService: StockLocationScopeService;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(StockLocationScopeService)
    stockLocationScopeService: StockLocationScopeService,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
    this.#stockLocationScopeService = stockLocationScopeService;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyFulfillmentSetCommand): Promise<void> {
    if (command.fulfillmentSets.length === 0) {
      return;
    }

    const fulfillmentSets: CreateFulfillmentSetCommand[] =
      await this.#storeReferenceResolver.resolve(command.fulfillmentSets);

    await this.#stockLocationScopeService.assertStockLocationsOfStores(
      fulfillmentSets,
    );

    await this.#fulfillmentSetPersistenceOutputPort.createMany(
      new CreateManyFulfillmentSetCommand(fulfillmentSets),
    );
  }
}
