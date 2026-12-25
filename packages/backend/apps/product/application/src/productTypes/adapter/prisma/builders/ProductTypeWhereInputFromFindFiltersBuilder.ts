import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ProductTypeFindFilters } from '../../../application/models/ProductTypeFindFilters.js';

export class ProductTypeWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductTypeWhereInput,
  [ProductTypeFindFilters]
> {
  public build(filters: ProductTypeFindFilters): Prisma.ProductTypeWhereInput {
    const where: Prisma.ProductTypeWhereInput = {};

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
