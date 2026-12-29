import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type TaxFindFilters } from '../../../application/models/TaxFindFilters.js';

export class TaxWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxWhereInput,
  [TaxFindFilters]
> {
  public build(filters: TaxFindFilters): Prisma.TaxWhereInput {
    const where: Prisma.TaxWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = { in: [...filters.ids] };
    }

    if (filters.nameLike !== undefined) {
      where.name = {
        contains: escapeLikePattern(filters.nameLike),
        mode: 'insensitive',
      };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = { in: [...filters.storeIds] };
    }

    if (filters.taxZoneIds !== undefined) {
      where.tax_zone_id = { in: [...filters.taxZoneIds] };
    }

    return where;
  }
}
