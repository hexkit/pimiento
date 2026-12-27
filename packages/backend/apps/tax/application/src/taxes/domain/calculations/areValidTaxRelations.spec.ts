import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxRelationFixtures } from '../fixtures/TaxRelationFixtures.js';
import { type TaxRelation } from '../models/TaxRelation.js';
import { TaxScope } from '../models/TaxScope.js';
import { areValidTaxRelations } from './areValidTaxRelations.js';

describe(areValidTaxRelations, () => {
  describe.each<[string, TaxRelation[], TaxScope, boolean]>([
    ['no relations of a line tax', [], TaxScope.line, true],
    ['no relations of an order tax', [], TaxScope.order, true],
    [
      'a relation of a line tax',
      [TaxRelationFixtures.any],
      TaxScope.line,
      true,
    ],
    [
      'a relation of an order tax',
      [TaxRelationFixtures.any],
      TaxScope.order,
      false,
    ],
    [
      'a relation with an invalid condition',
      [
        {
          ...TaxRelationFixtures.any,
          conditions: [
            { ...TaxConditionFixtures.withTypePlace, taxZoneIds: [] },
          ],
        },
      ],
      TaxScope.line,
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      relationsFixture: TaxRelation[],
      scopeFixture: TaxScope,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidTaxRelations(relationsFixture, scopeFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
