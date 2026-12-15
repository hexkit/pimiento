import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'store.store.find',
})
export class StoreFindQuery {
  public readonly ids: readonly string[];

  constructor(properties: Pick<StoreFindQuery, 'ids'>) {
    this.ids = properties.ids;
  }
}
