import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type UserFindFilters } from '../../../application/models/UserFindFilters.js';
import { escapeLikePattern } from '../calculations/escapeLikePattern.js';

export class UserWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.UserWhereInput,
  [UserFindFilters]
> {
  public build(filters: UserFindFilters): Prisma.UserWhereInput {
    return {
      AND: [
        ...(filters.email === undefined ? [] : [{ email: filters.email }]),
        ...(filters.emailLike === undefined
          ? []
          : [{ email: { contains: escapeLikePattern(filters.emailLike) } }]),
        ...(filters.ids === undefined
          ? []
          : [{ id: { in: [...filters.ids] } }]),
        ...(filters.oauthIdentity === undefined
          ? []
          : [
              {
                oauthIdentities: {
                  some: {
                    issuer: filters.oauthIdentity.issuer,
                    subject: filters.oauthIdentity.subject,
                  },
                },
              },
            ]),
      ],
    };
  }
}
