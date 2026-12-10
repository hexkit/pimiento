import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteCurrencyCommand } from '../models/DeleteCurrencyCommand.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../ports/CurrencyPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteCurrencyCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteCurrencyCommandHandler {
  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    private readonly currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {}

  public async handle(command: DeleteCurrencyCommand): Promise<void> {
    await this.currencyPersistenceOutputPort.delete(command);
  }
}
