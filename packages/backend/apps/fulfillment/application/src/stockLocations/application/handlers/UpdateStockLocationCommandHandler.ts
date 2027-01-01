import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidStockLocationAddress } from '../../domain/calculations/isValidStockLocationAddress.js';
import { isValidStockLocationName } from '../../domain/calculations/isValidStockLocationName.js';
import { InvalidStockLocationError } from '../models/InvalidStockLocationError.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { UpdateStockLocationCommand } from '../models/UpdateStockLocationCommand.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../ports/StockLocationPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateStockLocationCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateStockLocationCommandHandler implements CqrsCommandHandler<UpdateStockLocationCommand> {
  readonly #stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort;

  constructor(
    @inject(stockLocationPersistenceOutputPortIdentifier)
    stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort,
  ) {
    this.#stockLocationPersistenceOutputPort =
      stockLocationPersistenceOutputPort;
  }

  public async handle(command: UpdateStockLocationCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new StockLocationNotFoundError();
    }

    if (
      (command.name !== undefined && !isValidStockLocationName(command.name)) ||
      (command.address !== undefined &&
        !isValidStockLocationAddress(command.address))
    ) {
      throw new InvalidStockLocationError();
    }

    await this.#stockLocationPersistenceOutputPort.update(command);
  }
}
