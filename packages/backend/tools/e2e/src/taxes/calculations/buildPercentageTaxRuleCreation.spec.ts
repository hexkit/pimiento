import { beforeAll, describe, expect, it } from 'vitest';

import { buildPercentageTaxRuleCreation } from './buildPercentageTaxRuleCreation.js';

describe(buildPercentageTaxRuleCreation, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildPercentageTaxRuleCreation(
        'Books',
        10,
        4,
        ['tax-class-id'],
        ['tax-requirement-id'],
      );
    });

    it('should return the percentage as a decimal with its match', () => {
      expect(result).toStrictEqual({
        match: {
          conditions: [],
          taxClassIds: ['tax-class-id'],
          taxRequirementIds: ['tax-requirement-id'],
        },
        name: 'Books',
        rank: 10,
        treatment: {
          formula: {
            baseMultiplier: null,
            deductionAttributeKey: null,
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
        validity: { from: null, to: null },
      });
    });
  });
});
