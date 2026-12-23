import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type PriceSetFindFilters } from '../../../application/models/PriceSetFindFilters.js';

export class PriceSetWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.PriceSetWhereInput,
  [PriceSetFindFilters]
> {
  public build(filters: PriceSetFindFilters): Prisma.PriceSetWhereInput {
    const where: Prisma.PriceSetWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    return where;
  }
}
