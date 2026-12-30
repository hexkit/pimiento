import { IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';

export class IndexedProductFindQueryFixtures {
  public static get any(): IndexedProductFindQuery {
    return IndexedProductFindQueryFixtures.with({});
  }

  public static with(
    changes: Partial<IndexedProductFindQuery>,
  ): IndexedProductFindQuery {
    const fixture: IndexedProductFindQuery = new IndexedProductFindQuery({
      filters: {},
      pagination: { page: 1, pageSize: 10 },
      sort: { kind: 'relevance' },
      ...changes,
    });

    return fixture;
  }
}
