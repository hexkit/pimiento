import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.taxClassEntityRef.remove',
})
export class RemoveTaxClassEntityRefsCommand {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
