import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type CurrencyFindFilters } from '../../../application/models/CurrencyFindFilters.js';

export class CurrencyWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.CurrencyWhereInput,
  [CurrencyFindFilters]
> {
  public build(filters: CurrencyFindFilters): Prisma.CurrencyWhereInput {
    const where: Prisma.CurrencyWhereInput = {};

    if (filters.codes !== undefined) {
      where.code = {
        in: [...filters.codes],
      };
    }

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    return where;
  }
}
