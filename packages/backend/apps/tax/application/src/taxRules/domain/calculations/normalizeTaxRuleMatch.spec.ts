import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { normalizeTaxRuleMatch } from './normalizeTaxRuleMatch.js';

describe(normalizeTaxRuleMatch, () => {
  describe('having repeated ids with another case', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = normalizeTaxRuleMatch({
          conditions: [
            { ...TaxConditionFixtures.withTypePlace, taxZoneIds: ['A', 'a'] },
          ],
          taxClassIds: ['B', 'b'],
          taxRequirementIds: ['C', 'c'],
        });
      });

      it('should return each once in lowercase', () => {
        expect(result).toStrictEqual({
          conditions: [
            { ...TaxConditionFixtures.withTypePlace, taxZoneIds: ['a'] },
          ],
          taxClassIds: ['b'],
          taxRequirementIds: ['c'],
        });
      });
    });
  });
});
