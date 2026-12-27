import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxZoneFindFilters } from '../../../application/models/TaxZoneFindFilters.js';

export class TaxZoneWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxZoneWhereInput,
  [TaxZoneFindFilters]
> {
  public build(filters: TaxZoneFindFilters): Prisma.TaxZoneWhereInput {
    const where: Prisma.TaxZoneWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = { in: [...filters.ids] };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = { in: [...filters.storeIds] };
    }

    return where;
  }
}
