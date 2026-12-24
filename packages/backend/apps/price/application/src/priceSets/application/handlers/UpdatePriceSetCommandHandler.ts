import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidPrice } from '../../domain/calculations/isValidPrice.js';
import { PriceInvalidError } from '../models/PriceInvalidError.js';
import { UpdatePriceSetCommand } from '../models/UpdatePriceSetCommand.js';
import {
  type PriceSetPersistenceOutputPort,
  priceSetPersistenceOutputPortIdentifier,
} from '../ports/PriceSetPersistenceOutputPort.js';

@CommandHandler({
  command: UpdatePriceSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdatePriceSetCommandHandler implements CqrsCommandHandler<UpdatePriceSetCommand> {
  readonly #priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort;

  constructor(
    @inject(priceSetPersistenceOutputPortIdentifier)
    priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort,
  ) {
    this.#priceSetPersistenceOutputPort = priceSetPersistenceOutputPort;
  }

  public async handle(command: UpdatePriceSetCommand): Promise<void> {
    if (!command.prices.every(isValidPrice)) {
      throw new PriceInvalidError();
    }

    await this.#priceSetPersistenceOutputPort.update(command);
  }
}
