import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type Prisma } from '../../../../generated/prisma/client.js';
import { ServiceZoneFixtures } from '../../../application/fixtures/ServiceZoneFixtures.js';
import { type ServiceZoneFindFilters } from '../../../application/models/ServiceZoneFindFilters.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { ServiceZoneWhereInputFromFindFiltersBuilder } from './ServiceZoneWhereInputFromFindFiltersBuilder.js';

describe(ServiceZoneWhereInputFromFindFiltersBuilder, () => {
  let builder: ServiceZoneWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ServiceZoneWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ServiceZoneFindFilters, Prisma.ServiceZoneWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ServiceZoneFixtures.any.id] },
        { id: { in: [ServiceZoneFixtures.any.id] } },
      ],
      [
        'fulfillment set ids',
        { fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId] },
        {
          fulfillment_set_id: {
            in: [ServiceZoneFixtures.any.fulfillmentSetId],
          },
        },
      ],
      [
        'store ids',
        { storeIds: [FulfillmentSetFixtures.any.storeId] },
        {
          fulfillmentSet: {
            store_id: { in: [FulfillmentSetFixtures.any.storeId] },
          },
        },
      ],
      [
        'a name with LIKE wildcards',
        { nameLike: '50%_off' },
        { name: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'a country',
        { includeGeoZones: { country_code: 'ES', type: GeoZoneType.country } },
        {
          geoZones: { some: { OR: [{ country_code: 'ES', type: 'country' }] } },
        },
      ],
      [
        'a province',
        {
          includeGeoZones: {
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.province,
          },
        },
        {
          geoZones: {
            some: {
              OR: [
                { country_code: 'ES', type: 'country' },
                { country_code: 'ES', province_code: 'M', type: 'province' },
              ],
            },
          },
        },
      ],
      [
        'a city',
        {
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.city,
          },
        },
        {
          geoZones: {
            some: {
              OR: [
                { country_code: 'ES', type: 'country' },
                { country_code: 'ES', province_code: 'M', type: 'province' },
                {
                  city: 'Madrid',
                  country_code: 'ES',
                  province_code: 'M',
                  type: 'city',
                },
              ],
            },
          },
        },
      ],
      [
        'a zip',
        {
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.zip,
            zip: '28013',
          },
        },
        {
          geoZones: {
            some: {
              OR: [
                { country_code: 'ES', type: 'country' },
                { country_code: 'ES', province_code: 'M', type: 'province' },
                {
                  city: 'Madrid',
                  country_code: 'ES',
                  province_code: 'M',
                  type: 'city',
                },
                {
                  city: 'Madrid',
                  country_code: 'ES',
                  province_code: 'M',
                  type: 'zip',
                  zip: '28013',
                },
              ],
            },
          },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ServiceZoneFindFilters,
        expected: Prisma.ServiceZoneWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
