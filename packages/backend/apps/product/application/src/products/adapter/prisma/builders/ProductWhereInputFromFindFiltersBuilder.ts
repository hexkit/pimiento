import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ProductFindFilters } from '../../../application/models/ProductFindFilters.js';

export class ProductWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductWhereInput,
  [ProductFindFilters]
> {
  public build(filters: ProductFindFilters): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.statuses !== undefined) {
      where.status = {
        in: [...filters.statuses],
      };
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
