import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';

export class PublishedProductFindQueryFixtures {
  public static get any(): PublishedProductFindQuery {
    const fixture: PublishedProductFindQuery = new PublishedProductFindQuery({
      filters: {
        ids: [ProductFixtures.any.id],
        storeIds: [ProductFixtures.any.storeId],
      },
      pagination: { page: 1, pageSize: 5 },
    });

    return fixture;
  }
}
