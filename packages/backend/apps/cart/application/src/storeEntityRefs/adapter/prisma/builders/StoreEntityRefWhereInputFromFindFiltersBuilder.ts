import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type StoreEntityRefFindFilters } from '../../../application/models/StoreEntityRefFindFilters.js';

export class StoreEntityRefWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.StoreEntityRefWhereInput,
  [StoreEntityRefFindFilters]
> {
  public build(
    filters: StoreEntityRefFindFilters,
  ): Prisma.StoreEntityRefWhereInput {
    return {
      id: {
        in: [...filters.ids],
      },
    };
  }
}
