import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type PasswordCredentialFindFilters } from '../../../application/models/PasswordCredentialFindFilters.js';

export class PasswordCredentialWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.PasswordCredentialWhereInput,
  [PasswordCredentialFindFilters]
> {
  public build(
    filters: PasswordCredentialFindFilters,
  ): Prisma.PasswordCredentialWhereInput {
    return {
      user: {
        email: filters.userEmail,
      },
    };
  }
}
