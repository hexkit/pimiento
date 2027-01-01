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

    if (filters.countryCodes !== undefined) {
      where.country_code = {
        in: [...filters.countryCodes],
      };
    }

    if (filters.regionIds !== undefined) {
      where.region_id = {
        in: [...filters.regionIds],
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
