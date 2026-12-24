import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyPriceSetCommand } from '../models/DeleteManyPriceSetCommand.js';
import {
  type PriceSetPersistenceOutputPort,
  priceSetPersistenceOutputPortIdentifier,
} from '../ports/PriceSetPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyPriceSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyPriceSetCommandHandler implements CqrsCommandHandler<DeleteManyPriceSetCommand> {
  readonly #priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort;

  constructor(
    @inject(priceSetPersistenceOutputPortIdentifier)
    priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort,
  ) {
    this.#priceSetPersistenceOutputPort = priceSetPersistenceOutputPort;
  }

  public async handle(command: DeleteManyPriceSetCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#priceSetPersistenceOutputPort.deleteMany(command);
  }
}
