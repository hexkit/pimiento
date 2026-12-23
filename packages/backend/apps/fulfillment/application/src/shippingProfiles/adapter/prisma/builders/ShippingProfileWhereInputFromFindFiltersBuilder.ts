import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ShippingProfileFindFilters } from '../../../application/models/ShippingProfileFindFilters.js';

export class ShippingProfileWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ShippingProfileWhereInput,
  [ShippingProfileFindFilters]
> {
  public build(
    filters: ShippingProfileFindFilters,
  ): Prisma.ShippingProfileWhereInput {
    const where: Prisma.ShippingProfileWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.nameLike !== undefined) {
      where.name = {
        contains: escapeLikePattern(filters.nameLike),
        mode: 'insensitive',
      };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = {
        in: [...filters.storeIds],
      };
    }

    return where;
  }
}
