import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type CartFindFilters } from '../../../application/models/CartFindFilters.js';

export class CartWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.CartWhereInput,
  [CartFindFilters]
> {
  public build(filters: CartFindFilters): Prisma.CartWhereInput {
    const where: Prisma.CartWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.isCompleted !== undefined) {
      where.completed_at = filters.isCompleted ? { not: null } : null;
    }

    if (filters.storeIds !== undefined) {
      where.store_id = {
        in: [...filters.storeIds],
      };
    }

    if (filters.userIds !== undefined) {
      where.user_id = {
        in: [...filters.userIds],
      };
    }

    return where;
  }
}
