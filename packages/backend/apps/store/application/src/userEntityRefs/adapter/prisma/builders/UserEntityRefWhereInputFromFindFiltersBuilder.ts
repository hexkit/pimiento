import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type UserEntityRefFindFilters } from '../../../application/models/UserEntityRefFindFilters.js';

export class UserEntityRefWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.UserEntityRefWhereInput,
  [UserEntityRefFindFilters]
> {
  public build(
    filters: UserEntityRefFindFilters,
  ): Prisma.UserEntityRefWhereInput {
    return {
      id: {
        in: [...filters.ids],
      },
    };
  }
}
