import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type TaxClassFindFilters } from '../../../application/models/TaxClassFindFilters.js';

export class TaxClassWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxClassWhereInput,
  [TaxClassFindFilters]
> {
  public build(filters: TaxClassFindFilters): Prisma.TaxClassWhereInput {
    const where: Prisma.TaxClassWhereInput = {};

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

    return where;
  }
}
