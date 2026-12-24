import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type Prisma } from '../../../../generated/prisma/client.js';
import { ShippingOptionFixtures } from '../../../application/fixtures/ShippingOptionFixtures.js';
import { type ShippingOptionFindFilters } from '../../../application/models/ShippingOptionFindFilters.js';
import { ShippingOptionWhereInputFromFindFiltersBuilder } from './ShippingOptionWhereInputFromFindFiltersBuilder.js';

describe(ShippingOptionWhereInputFromFindFiltersBuilder, () => {
  let builder: ShippingOptionWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ShippingOptionWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ShippingOptionFindFilters, Prisma.ShippingOptionWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'fulfillment set ids',
        { fulfillmentSetIds: [FulfillmentSetFixtures.any.id] },
        {
          serviceZone: {
            fulfillment_set_id: { in: [FulfillmentSetFixtures.any.id] },
          },
        },
      ],
      [
        'every other filter',
        {
          ids: [ShippingOptionFixtures.any.id],
          serviceZoneIds: [ShippingOptionFixtures.any.serviceZoneId],
          shippingProfileIds: [ShippingOptionFixtures.any.shippingProfileId],
          storeIds: [ShippingOptionFixtures.any.storeId],
        },
        {
          id: { in: [ShippingOptionFixtures.any.id] },
          service_zone_id: { in: [ShippingOptionFixtures.any.serviceZoneId] },
          shipping_profile_id: {
            in: [ShippingOptionFixtures.any.shippingProfileId],
          },
          store_id: { in: [ShippingOptionFixtures.any.storeId] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ShippingOptionFindFilters,
        expected: Prisma.ShippingOptionWhereInput,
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
