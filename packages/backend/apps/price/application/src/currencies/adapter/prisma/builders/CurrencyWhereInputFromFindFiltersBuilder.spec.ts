import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { CurrencyFixtures } from '../../../application/fixtures/CurrencyFixtures.js';
import { type CurrencyFindFilters } from '../../../application/models/CurrencyFindFilters.js';
import { CurrencyWhereInputFromFindFiltersBuilder } from './CurrencyWhereInputFromFindFiltersBuilder.js';

describe(CurrencyWhereInputFromFindFiltersBuilder, () => {
  let builder: CurrencyWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new CurrencyWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, CurrencyFindFilters, Prisma.CurrencyWhereInput]>([
      ['no filters', {}, {}],
      ['an empty code list', { codes: [] }, { code: { in: [] } }],
      [
        'codes',
        { codes: [CurrencyFixtures.any.code] },
        { code: { in: [CurrencyFixtures.any.code] } },
      ],
      [
        'ids',
        { ids: [CurrencyFixtures.any.id] },
        { id: { in: [CurrencyFixtures.any.id] } },
      ],
      [
        'codes and ids',
        { codes: [CurrencyFixtures.any.code], ids: [CurrencyFixtures.any.id] },
        {
          code: { in: [CurrencyFixtures.any.code] },
          id: { in: [CurrencyFixtures.any.id] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: CurrencyFindFilters,
        expected: Prisma.CurrencyWhereInput,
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
