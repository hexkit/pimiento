import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type GeoZoneFindFilters } from '../../../application/models/GeoZoneFindFilters.js';
import { ServiceZoneWhereInputFromFindFiltersBuilder } from './ServiceZoneWhereInputFromFindFiltersBuilder.js';

export class GeoZoneWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.GeoZoneWhereInput,
  [GeoZoneFindFilters]
> {
  readonly #serviceZoneWhereInputBuilder: ServiceZoneWhereInputFromFindFiltersBuilder =
    new ServiceZoneWhereInputFromFindFiltersBuilder();

  public build(filters: GeoZoneFindFilters): Prisma.GeoZoneWhereInput {
    const where: Prisma.GeoZoneWhereInput = {};

    if (
      filters.fulfillmentSetIds !== undefined ||
      filters.storeIds !== undefined
    ) {
      where.serviceZone = this.#serviceZoneWhereInputBuilder.build({
        fulfillmentSetIds: filters.fulfillmentSetIds,
        storeIds: filters.storeIds,
      });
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

    return where;
  }
}
