import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateCurrencyCommand } from './CreateCurrencyCommand.js';

@Command({
  identifier: 'price.currency.createMany',
})
export class CreateManyCurrencyCommand {
  public readonly currencies: readonly CreateCurrencyCommand[];

  constructor(currencies: readonly CreateCurrencyCommand[]) {
    this.currencies = currencies;
  }
}
