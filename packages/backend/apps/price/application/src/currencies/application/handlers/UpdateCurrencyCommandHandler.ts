import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CurrencyService } from '../../domain/services/CurrencyService.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import { UpdateCurrencyCommand } from '../models/UpdateCurrencyCommand.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../ports/CurrencyPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateCurrencyCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateCurrencyCommandHandler {
  readonly #currencyService: CurrencyService = new CurrencyService();
  readonly #currencyPersistenceOutputPort: CurrencyPersistenceOutputPort;

  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {
    this.#currencyPersistenceOutputPort = currencyPersistenceOutputPort;
  }

  public async handle(command: UpdateCurrencyCommand): Promise<void> {
    if (
      command.decimal_digits !== undefined &&
      !this.#currencyService.isValidDecimalDigits(command.decimal_digits)
    ) {
      throw new CurrencyInvalidError();
    }

    await this.#currencyPersistenceOutputPort.update(command);
  }
}
