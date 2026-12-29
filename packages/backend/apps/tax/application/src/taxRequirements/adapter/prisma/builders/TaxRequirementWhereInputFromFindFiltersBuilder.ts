import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type TaxRequirementFindFilters } from '../../../application/models/TaxRequirementFindFilters.js';

export class TaxRequirementWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxRequirementWhereInput,
  [TaxRequirementFindFilters]
> {
  public build(
    filters: TaxRequirementFindFilters,
  ): Prisma.TaxRequirementWhereInput {
    const where: Prisma.TaxRequirementWhereInput = {};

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
