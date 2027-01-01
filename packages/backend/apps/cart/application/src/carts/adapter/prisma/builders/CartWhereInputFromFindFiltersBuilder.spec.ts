import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type CartFindFilters } from '../../../application/models/CartFindFilters.js';
import { CartWhereInputFromFindFiltersBuilder } from './CartWhereInputFromFindFiltersBuilder.js';

describe(CartWhereInputFromFindFiltersBuilder, () => {
  let cartWhereInputFromFindFiltersBuilder: CartWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    cartWhereInputFromFindFiltersBuilder =
      new CartWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, CartFindFilters, Prisma.CartWhereInput]>([
      ['no filters', {}, {}],
      ['ids', { ids: ['id'] }, { id: { in: ['id'] } }],
      [
        'completed carts',
        { isCompleted: true },
        { completed_at: { not: null } },
      ],
      ['open carts', { isCompleted: false }, { completed_at: null }],
      ['store ids', { storeIds: ['store'] }, { store_id: { in: ['store'] } }],
      ['user ids', { userIds: ['user'] }, { user_id: { in: ['user'] } }],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: CartFindFilters,
        expected: Prisma.CartWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = cartWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
