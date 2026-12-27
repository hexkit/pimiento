import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateTaxCommand } from './CreateTaxCommand.js';

@Command({
  identifier: 'tax.tax.createMany',
})
export class CreateManyTaxCommand {
  public readonly storeId: string;
  public readonly taxes: readonly CreateTaxCommand[];

  constructor(properties: CreateManyTaxCommand) {
    this.storeId = properties.storeId;
    this.taxes = properties.taxes;
  }
}
