import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type ShippingProfileEntityRefFindFilters } from '../../../application/models/ShippingProfileEntityRefFindFilters.js';

export class ShippingProfileEntityRefWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ShippingProfileEntityRefWhereInput,
  [ShippingProfileEntityRefFindFilters]
> {
  public build(
    filters: ShippingProfileEntityRefFindFilters,
  ): Prisma.ShippingProfileEntityRefWhereInput {
    return {
      id: {
        in: [...filters.ids],
      },
    };
  }
}
