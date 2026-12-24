import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type PriceFindFilters } from '../../../application/models/PriceFindFilters.js';

export class PriceWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.PriceWhereInput,
  [PriceFindFilters]
> {
  public build(filters: PriceFindFilters): Prisma.PriceWhereInput {
    const where: Prisma.PriceWhereInput = {};

    if (filters.priceSetIds !== undefined) {
      where.price_set_id = {
        in: [...filters.priceSetIds],
      };
    }

    return where;
  }
}
