import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateTaxClassCommand } from './CreateTaxClassCommand.js';

@Command({
  identifier: 'tax.taxClass.createMany',
})
export class CreateManyTaxClassCommand {
  public readonly storeId: string;
  public readonly taxClasses: readonly CreateTaxClassCommand[];

  constructor(properties: CreateManyTaxClassCommand) {
    this.storeId = properties.storeId;
    this.taxClasses = properties.taxClasses;
  }
}
