import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { StoreFixtures } from '../../../application/fixtures/StoreFixtures.js';
import { type StoreFindFilters } from '../../../application/models/StoreFindFilters.js';
import { StoreWhereInputFromFindFiltersBuilder } from './StoreWhereInputFromFindFiltersBuilder.js';

describe(StoreWhereInputFromFindFiltersBuilder, () => {
  let builder: StoreWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new StoreWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, StoreFindFilters, Prisma.StoreWhereInput]>([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [StoreFixtures.any.id] },
        { id: { in: [StoreFixtures.any.id] } },
      ],
      [
        'a name',
        { nameLike: 'Main' },
        { name: { contains: 'Main', mode: 'insensitive' } },
      ],
      [
        'a name with LIKE special characters',
        { nameLike: '100%_\\' },
        { name: { contains: '100\\%\\_\\\\', mode: 'insensitive' } },
      ],
      [
        'ids and a name',
        { ids: [StoreFixtures.any.id], nameLike: 'Main' },
        {
          id: { in: [StoreFixtures.any.id] },
          name: { contains: 'Main', mode: 'insensitive' },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: StoreFindFilters,
        expected: Prisma.StoreWhereInput,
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
