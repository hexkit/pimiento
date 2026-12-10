import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'price.currency.delete',
})
export class DeleteCurrencyCommand {
  public readonly id: string;

  constructor(id: string) {
    this.id = id;
  }
}
