import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ServiceZoneFindFilters } from '../../../application/models/ServiceZoneFindFilters.js';
import { type GeoZoneInclusionFilter } from '../../../domain/models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';

export class ServiceZoneWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ServiceZoneWhereInput,
  [ServiceZoneFindFilters]
> {
  public build(filters: ServiceZoneFindFilters): Prisma.ServiceZoneWhereInput {
    const where: Prisma.ServiceZoneWhereInput = {};

    if (filters.fulfillmentSetIds !== undefined) {
      where.fulfillment_set_id = {
        in: [...filters.fulfillmentSetIds],
      };
    }

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (filters.includeGeoZones !== undefined) {
      where.geoZones = {
        some: {
          OR: this.#toIncludedGeoZoneWhereInputs(filters.includeGeoZones),
        },
      };
    }

    if (filters.nameLike !== undefined) {
      where.name = {
        contains: escapeLikePattern(filters.nameLike),
        mode: 'insensitive',
      };
    }

    if (filters.storeIds !== undefined) {
      where.fulfillmentSet = {
        store_id: {
          in: [...filters.storeIds],
        },
      };
    }

    return where;
  }

  #toIncludedGeoZoneWhereInputs(
    filter: GeoZoneInclusionFilter,
  ): Prisma.GeoZoneWhereInput[] {
    const countryGeoZone: Prisma.GeoZoneWhereInput = {
      country_code: filter.country_code,
      type: 'country',
    };

    switch (filter.type) {
      case GeoZoneType.country:
        return [countryGeoZone];
      case GeoZoneType.province:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
        ];
      case GeoZoneType.city:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'city',
          },
        ];
      case GeoZoneType.zip:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'city',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'zip',
            zip: filter.zip,
          },
        ];
    }
  }
}
