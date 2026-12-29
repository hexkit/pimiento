import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.taxRule.deleteMany',
})
export class DeleteManyTaxRuleCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;
  public readonly taxId: string | undefined;

  constructor(properties: DeleteManyTaxRuleCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
    this.taxId = properties.taxId;
  }
}
