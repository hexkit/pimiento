import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'store.store.delete',
})
export class DeleteStoreCommand {
  public readonly id: string;

  constructor(id: string) {
    this.id = id;
  }
}
