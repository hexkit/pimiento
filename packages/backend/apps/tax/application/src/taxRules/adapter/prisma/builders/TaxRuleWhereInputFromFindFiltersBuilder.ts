import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxRuleFindFilters } from '../../../application/models/TaxRuleFindFilters.js';

export class TaxRuleWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.TaxRuleWhereInput,
  [TaxRuleFindFilters]
> {
  public build(filters: TaxRuleFindFilters): Prisma.TaxRuleWhereInput {
    const where: Prisma.TaxRuleWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = { in: [...filters.ids] };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = { in: [...filters.storeIds] };
    }

    if (filters.taxIds !== undefined) {
      where.tax_id = { in: [...filters.taxIds] };
    }

    return where;
  }
}
