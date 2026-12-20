import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyFulfillmentSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyFulfillmentSetCommandHandler implements CqrsCommandHandler<DeleteManyFulfillmentSetCommand> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
  }

  public async handle(command: DeleteManyFulfillmentSetCommand): Promise<void> {
    await this.#fulfillmentSetPersistenceOutputPort.deleteMany(command);
  }
}
