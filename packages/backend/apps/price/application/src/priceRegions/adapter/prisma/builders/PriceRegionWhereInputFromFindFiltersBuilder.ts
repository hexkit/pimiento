import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type PriceRegionFindFilters } from '../../../application/models/PriceRegionFindFilters.js';

export class PriceRegionWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.PriceRegionWhereInput,
  [PriceRegionFindFilters]
> {
  public build(filters: PriceRegionFindFilters): Prisma.PriceRegionWhereInput {
    const where: Prisma.PriceRegionWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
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
