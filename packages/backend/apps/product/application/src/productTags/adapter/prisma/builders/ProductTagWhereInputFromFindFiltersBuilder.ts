import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ProductTagFindFilters } from '../../../application/models/ProductTagFindFilters.js';

export class ProductTagWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductTagWhereInput,
  [ProductTagFindFilters]
> {
  public build(filters: ProductTagFindFilters): Prisma.ProductTagWhereInput {
    const where: Prisma.ProductTagWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.valueLike !== undefined) {
      where.value = {
        contains: escapeLikePattern(filters.valueLike),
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
