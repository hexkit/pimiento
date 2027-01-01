import { ProductVariantFixtures } from '../../../productVariants/application/fixtures/ProductVariantFixtures.js';
import { PublishedProductVariantFindQuery } from '../models/PublishedProductVariantFindQuery.js';

export class PublishedProductVariantFindQueryFixtures {
  public static get any(): PublishedProductVariantFindQuery {
    const fixture: PublishedProductVariantFindQuery =
      new PublishedProductVariantFindQuery({
        filters: {
          ids: [ProductVariantFixtures.any.id],
          productIds: [ProductVariantFixtures.any.productId],
          storeIds: [ProductVariantFixtures.any.storeId],
        },
        pagination: { page: 2, pageSize: 5 },
      });

    return fixture;
  }
}
