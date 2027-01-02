import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type ProductVariantFindFilters } from '../../../application/models/ProductVariantFindFilters.js';

export class ProductVariantWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductVariantWhereInput,
  [ProductVariantFindFilters]
> {
  public build(
    filters: ProductVariantFindFilters,
  ): Prisma.ProductVariantWhereInput {
    const where: Prisma.ProductVariantWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.productIds !== undefined) {
      where.product_id = {
        in: [...filters.productIds],
      };
    }

    if (filters.productStatuses !== undefined) {
      where.product = {
        status: {
          in: [...filters.productStatuses],
        },
      };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = {
        in: [...filters.storeIds],
      };
    }

    return where;
  }
}
