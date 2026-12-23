import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ShippingProfileFixtures } from '../../../application/fixtures/ShippingProfileFixtures.js';
import { type ShippingProfileFindFilters } from '../../../application/models/ShippingProfileFindFilters.js';
import { ShippingProfileWhereInputFromFindFiltersBuilder } from './ShippingProfileWhereInputFromFindFiltersBuilder.js';

describe(ShippingProfileWhereInputFromFindFiltersBuilder, () => {
  let builder: ShippingProfileWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ShippingProfileWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ShippingProfileFindFilters, Prisma.ShippingProfileWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ShippingProfileFixtures.any.id] },
        { id: { in: [ShippingProfileFixtures.any.id] } },
      ],
      [
        'store ids',
        { storeIds: [ShippingProfileFixtures.any.storeId] },
        { store_id: { in: [ShippingProfileFixtures.any.storeId] } },
      ],
      [
        'a name with LIKE wildcards',
        { nameLike: '50%_off' },
        { name: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [ShippingProfileFixtures.any.id],
          nameLike: 'Frag',
          storeIds: [ShippingProfileFixtures.any.storeId],
        },
        {
          id: { in: [ShippingProfileFixtures.any.id] },
          name: { contains: 'Frag', mode: 'insensitive' },
          store_id: { in: [ShippingProfileFixtures.any.storeId] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ShippingProfileFindFilters,
        expected: Prisma.ShippingProfileWhereInput,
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
