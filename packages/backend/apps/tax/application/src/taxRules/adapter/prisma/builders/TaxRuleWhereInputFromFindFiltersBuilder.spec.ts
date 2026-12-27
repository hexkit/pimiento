import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxRuleFindFilters } from '../../../application/models/TaxRuleFindFilters.js';
import { TaxRuleWhereInputFromFindFiltersBuilder } from './TaxRuleWhereInputFromFindFiltersBuilder.js';

describe(TaxRuleWhereInputFromFindFiltersBuilder, () => {
  let taxRuleWhereInputFromFindFiltersBuilder: TaxRuleWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    taxRuleWhereInputFromFindFiltersBuilder =
      new TaxRuleWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, TaxRuleFindFilters, Prisma.TaxRuleWhereInput]>([
      ['no filters', {}, {}],
      ['ids', { ids: ['id'] }, { id: { in: ['id'] } }],
      ['store ids', { storeIds: ['id'] }, { store_id: { in: ['id'] } }],
      ['taxIds', { taxIds: ['id'] }, { tax_id: { in: ['id'] } }],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: TaxRuleFindFilters,
        expected: Prisma.TaxRuleWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              taxRuleWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the conditions', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
