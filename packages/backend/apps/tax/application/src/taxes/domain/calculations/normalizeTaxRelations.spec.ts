import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxRelationFixtures } from '../fixtures/TaxRelationFixtures.js';
import { normalizeTaxRelations } from './normalizeTaxRelations.js';

describe(normalizeTaxRelations, () => {
  describe('having a relation with uppercase ids', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = normalizeTaxRelations([
          {
            conditions: [
              {
                ...TaxConditionFixtures.withTypePlace,
                taxZoneIds: TaxConditionFixtures.withTypePlace.taxZoneIds.map(
                  (id: string): string => id.toUpperCase(),
                ),
              },
            ],
            kind: TaxRelationFixtures.any.kind,
            relatedTaxId: TaxRelationFixtures.any.relatedTaxId.toUpperCase(),
          },
        ]);
      });

      it('should return them in lowercase', () => {
        expect(result).toStrictEqual([
          {
            ...TaxRelationFixtures.any,
            conditions: [TaxConditionFixtures.withTypePlace],
          },
        ]);
      });
    });
  });
});
