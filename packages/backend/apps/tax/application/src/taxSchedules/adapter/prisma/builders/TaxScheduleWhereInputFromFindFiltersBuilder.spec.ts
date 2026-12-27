import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxScheduleFindFilters } from '../../../application/models/TaxScheduleFindFilters.js';
import { TaxScheduleWhereInputFromFindFiltersBuilder } from './TaxScheduleWhereInputFromFindFiltersBuilder.js';

describe(TaxScheduleWhereInputFromFindFiltersBuilder, () => {
  describe('.build', () => {
    describe.each<[string, TaxScheduleFindFilters, unknown]>([
      ['no filters', {}, {}],
      ['store ids', { storeIds: ['store'] }, { id: { in: ['store'] } }],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: TaxScheduleFindFilters,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = new TaxScheduleWhereInputFromFindFiltersBuilder().build(
              filtersFixture,
            );
          });

          it('should return the criteria', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
