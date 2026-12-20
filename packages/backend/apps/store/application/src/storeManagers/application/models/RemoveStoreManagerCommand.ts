import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'store.storeManager.remove',
})
export class RemoveStoreManagerCommand {
  public readonly storeId: string;
  public readonly userId: string;

  constructor(storeId: string, userId: string) {
    this.storeId = storeId;
    this.userId = userId;
  }
}
