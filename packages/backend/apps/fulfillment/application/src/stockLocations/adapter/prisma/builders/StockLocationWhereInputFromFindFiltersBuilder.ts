import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type StockLocationFindFilters } from '../../../application/models/StockLocationFindFilters.js';

export class StockLocationWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.StockLocationWhereInput,
  [StockLocationFindFilters]
> {
  public build(
    filters: StockLocationFindFilters,
  ): Prisma.StockLocationWhereInput {
    const where: Prisma.StockLocationWhereInput = {};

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
