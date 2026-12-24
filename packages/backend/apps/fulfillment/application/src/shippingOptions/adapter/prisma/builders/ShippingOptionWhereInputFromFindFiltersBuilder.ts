import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type ShippingOptionFindFilters } from '../../../application/models/ShippingOptionFindFilters.js';

export class ShippingOptionWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ShippingOptionWhereInput,
  [ShippingOptionFindFilters]
> {
  public build(
    filters: ShippingOptionFindFilters,
  ): Prisma.ShippingOptionWhereInput {
    const where: Prisma.ShippingOptionWhereInput = {};

    if (filters.fulfillmentSetIds !== undefined) {
      where.serviceZone = {
        fulfillment_set_id: {
          in: [...filters.fulfillmentSetIds],
        },
      };
    }

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.serviceZoneIds !== undefined) {
      where.service_zone_id = {
        in: [...filters.serviceZoneIds],
      };
    }

    if (filters.shippingProfileIds !== undefined) {
      where.shipping_profile_id = {
        in: [...filters.shippingProfileIds],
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
