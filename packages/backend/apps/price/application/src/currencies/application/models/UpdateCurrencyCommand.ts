import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CurrencyFindQuery } from './CurrencyFindQuery.js';
import { type CurrencyToUpdate } from './CurrencyToUpdate.js';

@Command({
  identifier: 'price.currency.update',
})
export class UpdateCurrencyCommand {
  public readonly decimal_digits: number | undefined;
  public readonly name: string | undefined;
  public readonly native_symbol: string | undefined;
  public readonly query: CurrencyFindQuery;
  public readonly symbol: string | undefined;

  constructor(query: CurrencyFindQuery, currency: CurrencyToUpdate) {
    this.decimal_digits = currency.decimal_digits;
    this.name = currency.name;
    this.native_symbol = currency.native_symbol;
    this.query = query;
    this.symbol = currency.symbol;
  }
}
