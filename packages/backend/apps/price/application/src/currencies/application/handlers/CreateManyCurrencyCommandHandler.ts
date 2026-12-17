import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CurrencyService } from '../../domain/services/CurrencyService.js';
import { type CreateCurrencyCommand } from '../models/CreateCurrencyCommand.js';
import { CreateManyCurrencyCommand } from '../models/CreateManyCurrencyCommand.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../ports/CurrencyPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyCurrencyCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyCurrencyCommandHandler {
  readonly #currencyService: CurrencyService = new CurrencyService();
  readonly #currencyPersistenceOutputPort: CurrencyPersistenceOutputPort;

  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {
    this.#currencyPersistenceOutputPort = currencyPersistenceOutputPort;
  }

  public async handle(command: CreateManyCurrencyCommand): Promise<void> {
    for (const currency of command.currencies) {
      this.#assertCurrency(currency);
    }

    await this.#currencyPersistenceOutputPort.createMany(command);
  }

  #assertCurrency(currency: CreateCurrencyCommand): void {
    if (
      !this.#currencyService.isValidCode(currency.code) ||
      !this.#currencyService.isValidDecimalDigits(currency.decimal_digits)
    ) {
      throw new CurrencyInvalidError();
    }
  }
}
