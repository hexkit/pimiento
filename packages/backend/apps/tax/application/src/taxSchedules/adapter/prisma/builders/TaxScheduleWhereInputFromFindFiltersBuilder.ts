import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxScheduleFindFilters } from '../../../application/models/TaxScheduleFindFilters.js';
export class TaxScheduleWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.StoreEntityRefWhereInput,
  [TaxScheduleFindFilters]
> {
  public build(
    filters: TaxScheduleFindFilters,
  ): Prisma.StoreEntityRefWhereInput {
    const where: Prisma.StoreEntityRefWhereInput = {};

    if (filters.storeIds !== undefined) {
      where.id = { in: [...filters.storeIds] };
    }

    return where;
  }
}
