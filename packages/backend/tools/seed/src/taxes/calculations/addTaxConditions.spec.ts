import { beforeAll, describe, expect, it } from 'vitest';

import { TaxPlace } from '@pimiento/backend-tax-grpc';

import { SeedTaxRuleFixtures } from '../fixtures/SeedTaxRuleFixtures.js';
import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { addTaxConditions } from './addTaxConditions.js';

describe(addTaxConditions, () => {
  describe('having a tax rule with conditions', () => {
    let conditionFixture: SeedTaxCondition;
    let taxRuleFixture: SeedTaxRule;

    beforeAll(() => {
      conditionFixture = {
        isInZone: false,
        place: TaxPlace.TAX_PLACE_DESTINATION,
        zoneName: 'Mainland',
      };
      taxRuleFixture = SeedTaxRuleFixtures.withReferences;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = addTaxConditions([taxRuleFixture], [conditionFixture]);
      });

      it('should return the tax rule with every condition', () => {
        expect(result).toStrictEqual([
          {
            ...taxRuleFixture,
            conditions: [conditionFixture, ...taxRuleFixture.conditions],
          },
        ]);
      });
    });
  });
});
