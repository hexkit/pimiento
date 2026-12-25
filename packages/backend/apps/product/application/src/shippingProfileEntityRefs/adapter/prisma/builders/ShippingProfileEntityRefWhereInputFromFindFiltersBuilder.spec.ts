import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type ShippingProfileEntityRefFindFilters } from '../../../application/models/ShippingProfileEntityRefFindFilters.js';
import { ShippingProfileEntityRefWhereInputFromFindFiltersBuilder } from './ShippingProfileEntityRefWhereInputFromFindFiltersBuilder.js';

describe(ShippingProfileEntityRefWhereInputFromFindFiltersBuilder, () => {
  let builder: ShippingProfileEntityRefWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ShippingProfileEntityRefWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [
        string,
        ShippingProfileEntityRefFindFilters,
        Prisma.ShippingProfileEntityRefWhereInput,
      ]
    >([
      ['no ids', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: ['10000000-0000-4000-8000-000000000001'] },
        { id: { in: ['10000000-0000-4000-8000-000000000001'] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ShippingProfileEntityRefFindFilters,
        expected: Prisma.ShippingProfileEntityRefWhereInput,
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
