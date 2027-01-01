import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type FulfillmentSetFindFilters } from '../../../application/models/FulfillmentSetFindFilters.js';

export class FulfillmentSetWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.FulfillmentSetWhereInput,
  [FulfillmentSetFindFilters]
> {
  public build(
    filters: FulfillmentSetFindFilters,
  ): Prisma.FulfillmentSetWhereInput {
    const where: Prisma.FulfillmentSetWhereInput = {};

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

    if (filters.stockLocationIds !== undefined) {
      where.stock_location_id = {
        in: [...filters.stockLocationIds],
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
