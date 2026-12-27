import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.js';
import { normalizeTaxConditions } from './normalizeTaxConditions.js';

describe(normalizeTaxConditions, () => {
  describe('having a place condition with a repeated uppercase tax zone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = normalizeTaxConditions([
          TaxConditionFixtures.withTypeBuyerKind,
          {
            ...TaxConditionFixtures.withTypePlace,
            taxZoneIds: TaxConditionFixtures.withTypePlace.taxZoneIds.flatMap(
              (id: string): string[] => [id.toUpperCase(), id],
            ),
          },
        ]);
      });

      it('should return each tax zone once in lowercase', () => {
        expect(result).toStrictEqual([
          TaxConditionFixtures.withTypeBuyerKind,
          TaxConditionFixtures.withTypePlace,
        ]);
      });
    });
  });
});
