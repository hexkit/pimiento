import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'price.currency.findById',
})
export class CurrencyFindByIdQuery {
  public readonly id: string;

  constructor(id: string) {
    this.id = id;
  }
}
