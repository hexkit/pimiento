import { beforeAll, describe, expect, it } from 'vitest';

import { TaxBuyerKind, TaxPlace } from '@pimiento/backend-tax-grpc';

import { SeedTaxRuleFixtures } from '../fixtures/SeedTaxRuleFixtures.js';
import { TaxReferencesFixtures } from '../fixtures/TaxReferencesFixtures.js';
import { buildTaxRules } from './buildTaxRules.js';

describe(buildTaxRules, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildTaxRules(
        'tax-id',
        [SeedTaxRuleFixtures.any, SeedTaxRuleFixtures.withReferences],
        TaxReferencesFixtures.any,
      );
    });

    it('should return the tax rules, ranked in order, with their references', () => {
      expect(result).toStrictEqual([
        {
          match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
          name: 'Shipping',
          rank: 10,
          taxId: 'tax-id',
          treatment: SeedTaxRuleFixtures.any.treatment,
        },
        {
          match: {
            conditions: [
              {
                condition: {
                  $case: 'place',
                  place: {
                    negated: false,
                    place: TaxPlace.TAX_PLACE_ORIGIN,
                    taxZoneIds: ['zone-id'],
                  },
                },
              },
              {
                condition: {
                  $case: 'buyerKind',
                  buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS },
                },
              },
            ],
            taxClassIds: ['class-id'],
            taxRequirementIds: ['requirement-id'],
          },
          name: 'Books',
          rank: 20,
          taxId: 'tax-id',
          treatment: SeedTaxRuleFixtures.withReferences.treatment,
        },
      ]);
    });
  });
});
