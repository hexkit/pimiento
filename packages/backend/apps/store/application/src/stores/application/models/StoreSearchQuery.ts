import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'store.store.search',
})
export class StoreSearchQuery {
  public readonly page: number | undefined;
  public readonly pageSize: number | undefined;

  constructor(properties: Partial<StoreSearchQuery>) {
    this.page = properties.page;
    this.pageSize = properties.pageSize;
  }
}
