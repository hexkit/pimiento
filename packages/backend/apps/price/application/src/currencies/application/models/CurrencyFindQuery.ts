import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'price.currency.find',
})
export class CurrencyFindQuery {
  public readonly codes: readonly string[] | undefined;

  constructor(properties: Partial<CurrencyFindQuery>) {
    this.codes = properties.codes;
  }
}
