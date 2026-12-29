import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.taxClassEntityRef.add',
})
export class AddTaxClassEntityRefsCommand {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
