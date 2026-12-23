import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type StoreManagerFindFilters } from '../../../application/models/StoreManagerFindFilters.js';

export class StoreManagerWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.StoreManagerWhereInput,
  [StoreManagerFindFilters]
> {
  public build(
    filters: StoreManagerFindFilters,
  ): Prisma.StoreManagerWhereInput {
    const where: Prisma.StoreManagerWhereInput = {};

    if (filters.storeIds !== undefined) {
      where.store_id = {
        in: [...filters.storeIds],
      };
    }

    return where;
  }
}
