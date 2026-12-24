import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type PriceRegionCountryFindFilters } from '../../../application/models/PriceRegionCountryFindFilters.js';

export class PriceRegionCountryWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.PriceRegionCountryWhereInput,
  [PriceRegionCountryFindFilters]
> {
  public build(
    filters: PriceRegionCountryFindFilters,
  ): Prisma.PriceRegionCountryWhereInput {
    const where: Prisma.PriceRegionCountryWhereInput = {};

    if (filters.regionIds !== undefined) {
      where.region_id = {
        in: [...filters.regionIds],
      };
    }

    return where;
  }
}
