import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type StoreFindFilters } from '../../../application/models/StoreFindFilters.js';
import { escapeLikePattern } from '../calculations/escapeLikePattern.js';

export class StoreWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.StoreWhereInput,
  [StoreFindFilters]
> {
  public build(filters: StoreFindFilters): Prisma.StoreWhereInput {
    const where: Prisma.StoreWhereInput = {};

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

    return where;
  }
}
