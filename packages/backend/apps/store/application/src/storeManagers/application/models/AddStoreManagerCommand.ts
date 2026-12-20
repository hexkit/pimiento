import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'store.storeManager.add',
})
export class AddStoreManagerCommand {
  public readonly storeId: string;
  public readonly userId: string;

  constructor(storeId: string, userId: string) {
    this.storeId = storeId;
    this.userId = userId;
  }
}
