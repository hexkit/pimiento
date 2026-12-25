import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ProductOptionFindFilters } from '../../../application/models/ProductOptionFindFilters.js';

export class ProductOptionWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductOptionWhereInput,
  [ProductOptionFindFilters]
> {
  public build(
    filters: ProductOptionFindFilters,
  ): Prisma.ProductOptionWhereInput {
    const where: Prisma.ProductOptionWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.isExclusive !== undefined) {
      where.is_exclusive = filters.isExclusive;
    }

    if (filters.titleLike !== undefined) {
      where.title = {
        contains: escapeLikePattern(filters.titleLike),
        mode: 'insensitive',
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
