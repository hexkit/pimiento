import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxClassEntityRefFindFilters } from '../../../application/models/TaxClassEntityRefFindFilters.js';

export class TaxClassEntityRefWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxClassEntityRefWhereInput,
  [TaxClassEntityRefFindFilters]
> {
  public build(
    filters: TaxClassEntityRefFindFilters,
  ): Prisma.TaxClassEntityRefWhereInput {
    return {
      id: {
        in: [...filters.ids],
      },
    };
  }
}
