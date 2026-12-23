import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidPrice } from '../../domain/calculations/isValidPrice.js';
import { CreateManyPriceSetCommand } from '../models/CreateManyPriceSetCommand.js';
import { type CreatePriceSetCommand } from '../models/CreatePriceSetCommand.js';
import { PriceInvalidError } from '../models/PriceInvalidError.js';
import {
  type PriceSetPersistenceOutputPort,
  priceSetPersistenceOutputPortIdentifier,
} from '../ports/PriceSetPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyPriceSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyPriceSetCommandHandler implements CqrsCommandHandler<CreateManyPriceSetCommand> {
  readonly #priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort;

  constructor(
    @inject(priceSetPersistenceOutputPortIdentifier)
    priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort,
  ) {
    this.#priceSetPersistenceOutputPort = priceSetPersistenceOutputPort;
  }

  public async handle(command: CreateManyPriceSetCommand): Promise<void> {
    if (command.priceSets.length === 0) {
      return;
    }

    if (
      !command.priceSets.every((priceSet: CreatePriceSetCommand): boolean =>
        priceSet.prices.every(isValidPrice),
      )
    ) {
      throw new PriceInvalidError();
    }

    await this.#priceSetPersistenceOutputPort.createMany(command);
  }
}
