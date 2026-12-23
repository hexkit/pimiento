import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type Prisma } from '../../../../generated/prisma/client.js';
import { GeoZoneFixtures } from '../../../application/fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../../../application/fixtures/ServiceZoneFixtures.js';
import { type GeoZoneFindFilters } from '../../../application/models/GeoZoneFindFilters.js';
import { GeoZoneWhereInputFromFindFiltersBuilder } from './GeoZoneWhereInputFromFindFiltersBuilder.js';

describe(GeoZoneWhereInputFromFindFiltersBuilder, () => {
  let builder: GeoZoneWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new GeoZoneWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, GeoZoneFindFilters, Prisma.GeoZoneWhereInput]>([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids and service zone ids',
        {
          ids: [GeoZoneFixtures.any.id],
          serviceZoneIds: [ServiceZoneFixtures.any.id],
        },
        {
          id: { in: [GeoZoneFixtures.any.id] },
          service_zone_id: { in: [ServiceZoneFixtures.any.id] },
        },
      ],
      [
        'fulfillment set ids',
        { fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId] },
        {
          serviceZone: {
            fulfillment_set_id: {
              in: [ServiceZoneFixtures.any.fulfillmentSetId],
            },
          },
        },
      ],
      [
        'store ids',
        { storeIds: [FulfillmentSetFixtures.any.storeId] },
        {
          serviceZone: {
            fulfillmentSet: {
              store_id: { in: [FulfillmentSetFixtures.any.storeId] },
            },
          },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: GeoZoneFindFilters,
        expected: Prisma.GeoZoneWhereInput,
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
