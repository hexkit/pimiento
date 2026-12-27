import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateTaxRuleCommand } from './CreateTaxRuleCommand.js';

@Command({
  identifier: 'tax.taxRule.createMany',
})
export class CreateManyTaxRuleCommand {
  public readonly storeId: string;
  public readonly taxRules: readonly CreateTaxRuleCommand[];

  constructor(properties: CreateManyTaxRuleCommand) {
    this.storeId = properties.storeId;
    this.taxRules = properties.taxRules;
  }
}
