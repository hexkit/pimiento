import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isValidStockLocationAddress } from '../../domain/calculations/isValidStockLocationAddress.js';
import { isValidStockLocationName } from '../../domain/calculations/isValidStockLocationName.js';
import { CreateManyStockLocationCommand } from '../models/CreateManyStockLocationCommand.js';
import { type CreateStockLocationCommand } from '../models/CreateStockLocationCommand.js';
import { InvalidStockLocationError } from '../models/InvalidStockLocationError.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../ports/StockLocationPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyStockLocationCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyStockLocationCommandHandler implements CqrsCommandHandler<CreateManyStockLocationCommand> {
  readonly #stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(stockLocationPersistenceOutputPortIdentifier)
    stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#stockLocationPersistenceOutputPort =
      stockLocationPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyStockLocationCommand): Promise<void> {
    if (command.stockLocations.length === 0) {
      return;
    }

    if (
      !command.stockLocations.every(
        (stockLocation: CreateStockLocationCommand): boolean =>
          isValidStockLocationName(stockLocation.name) &&
          isValidStockLocationAddress(stockLocation.address),
      )
    ) {
      throw new InvalidStockLocationError();
    }

    const stockLocations: CreateStockLocationCommand[] =
      await this.#storeReferenceResolver.resolve(command.stockLocations);

    await this.#stockLocationPersistenceOutputPort.createMany(
      new CreateManyStockLocationCommand(stockLocations),
    );
  }
}
