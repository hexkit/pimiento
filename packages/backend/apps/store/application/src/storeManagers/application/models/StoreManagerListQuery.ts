import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'store.storeManager.list',
})
export class StoreManagerListQuery {
  public readonly storeId: string;

  constructor(storeId: string) {
    this.storeId = storeId;
  }
}
