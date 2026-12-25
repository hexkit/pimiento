import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ProductCategoryFindFilters } from '../../../application/models/ProductCategoryFindFilters.js';

export class ProductCategoryWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductCategoryWhereInput,
  [ProductCategoryFindFilters]
> {
  public build(
    filters: ProductCategoryFindFilters,
  ): Prisma.ProductCategoryWhereInput {
    const where: Prisma.ProductCategoryWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.nameLike !== undefined) {
      where.name = {
        contains: escapeLikePattern(filters.nameLike),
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
