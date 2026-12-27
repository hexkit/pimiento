import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.js';
import { collectTaxZoneIds } from './collectTaxZoneIds.js';

describe(collectTaxZoneIds, () => {
  describe('having two place conditions with the same tax zone and another condition', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = collectTaxZoneIds([
          TaxConditionFixtures.withTypePlace,
          TaxConditionFixtures.withTypeBuyerKind,
          { ...TaxConditionFixtures.withTypePlace, isNegated: true },
        ]);
      });

      it('should return each tax zone once', () => {
        expect(result).toStrictEqual(
          TaxConditionFixtures.withTypePlace.taxZoneIds,
        );
      });
    });
  });
});
