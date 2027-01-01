import { listIso3166SubdivisionLineage } from '@pimiento/backend-iso-3166';
import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { type ServiceZoneFindFilters } from '../../../application/models/ServiceZoneFindFilters.js';
import { normalizePostalCode } from '../../../domain/calculations/normalizePostalCode.js';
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

    if (filter.type === GeoZoneType.country) {
      return [countryGeoZone];
    }

    const province: Prisma.GeoZoneWhereInput = {
      country_code: filter.country_code,
      province_code: {
        in: listIso3166SubdivisionLineage(
          filter.country_code,
          filter.province_code,
        ),
      },
    };
    const provinceGeoZone: Prisma.GeoZoneWhereInput = {
      ...province,
      type: 'province',
    };

    if (filter.type === GeoZoneType.province) {
      return [countryGeoZone, provinceGeoZone];
    }

    const city: Prisma.GeoZoneWhereInput = {
      ...province,
      city: this.#toSameTextFilter(filter.city),
    };
    const cityGeoZone: Prisma.GeoZoneWhereInput = { ...city, type: 'city' };

    if (filter.type === GeoZoneType.city) {
      return [countryGeoZone, provinceGeoZone, cityGeoZone];
    }

    return [
      countryGeoZone,
      provinceGeoZone,
      cityGeoZone,
      {
        ...city,
        normalized_zip: normalizePostalCode(filter.zip),
        type: 'zip',
      },
    ];
  }

  /** Prisma compares ignoring case with ILIKE, so a wildcard needs escaping. */
  #toSameTextFilter(text: string): Prisma.StringNullableFilter {
    return { equals: escapeLikePattern(text.trim()), mode: 'insensitive' };
  }
}
