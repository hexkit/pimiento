import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type GeoZoneFindFilters } from '../../../application/models/GeoZoneFindFilters.js';

export class GeoZoneWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.GeoZoneWhereInput,
  [GeoZoneFindFilters]
> {
  public build(filters: GeoZoneFindFilters): Prisma.GeoZoneWhereInput {
    const where: Prisma.GeoZoneWhereInput = {};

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
