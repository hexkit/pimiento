import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.taxClass.update',
})
export class UpdateTaxClassCommand {
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly storeId: string;

  constructor(properties: UpdateTaxClassCommand) {
    this.id = properties.id;
    this.name = properties.name;
    this.storeId = properties.storeId;
  }
}
