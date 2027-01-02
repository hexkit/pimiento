import { beforeAll, describe, expect, it } from 'vitest';

import {
  type AppliedTax,
  TaxEffect as TaxEffectMessage,
  type UntaxedTreatment as UntaxedTreatmentMessage,
  UntaxedCategory as UntaxedCategoryMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxEffect } from '../../../domain/models/TaxEffect.js';
import { UntaxedCategory } from '../../../domain/models/UntaxedCategory.js';
import { CalculateTaxesResponseFixtures } from '../fixtures/CalculateTaxesResponseFixtures.js';
import { buildTaxLines } from './buildTaxLines.js';

function buildTaxLinesOf(appliedTax: Partial<AppliedTax>): unknown {
  return buildTaxLines([
    {
      missingInputs: [],
      options: [
        CalculateTaxesResponseFixtures.buildOption([
          { ...CalculateTaxesResponseFixtures.anyAppliedTax, ...appliedTax },
        ]),
      ],
      subject: { $case: 'itemId', itemId: 'item' },
    },
  ]);
}

describe(buildTaxLines, () => {
  describe('having an item, a shipping charge, and an order fee', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxLines(CalculateTaxesResponseFixtures.any.lines);
      });

      it('should return a line for each of them', () => {
        expect(result).toStrictEqual([
          {
            amount: { decimals: 2, value: 364n },
            effect: TaxEffect.charge,
            isIncluded: true,
            itemId: 'item',
            name: 'IVA',
            rate: { decimals: 2, value: 21n },
            shippingMethodId: null,
            taxableAmount: { decimals: 2, value: 1736n },
            taxId: 'tax',
            taxRuleId: 'taxRule',
            untaxed: null,
          },
          {
            amount: { decimals: 2, value: 0n },
            effect: TaxEffect.charge,
            isIncluded: true,
            itemId: null,
            name: 'IVA',
            rate: null,
            shippingMethodId: 'shippingMethod',
            taxableAmount: { decimals: 2, value: 1736n },
            taxId: 'tax',
            taxRuleId: 'taxRule',
            untaxed: {
              category: UntaxedCategory.exempt,
              reason: null,
              reasonCode: 'VATEX-EU-132',
            },
          },
          {
            amount: { decimals: 2, value: 364n },
            effect: TaxEffect.withhold,
            isIncluded: false,
            itemId: null,
            name: 'Fee',
            rate: null,
            shippingMethodId: null,
            taxableAmount: { decimals: 2, value: 1736n },
            taxId: 'fee',
            taxRuleId: 'taxRule',
            untaxed: null,
          },
        ]);
      });
    });
  });

  describe.each<[string, TaxEffectMessage, TaxEffect]>([
    ['a charge', TaxEffectMessage.TAX_EFFECT_CHARGE, TaxEffect.charge],
    ['a withholding', TaxEffectMessage.TAX_EFFECT_WITHHOLD, TaxEffect.withhold],
    ['a report', TaxEffectMessage.TAX_EFFECT_REPORT, TaxEffect.report],
  ])(
    'having %s',
    (_: string, effectFixture: TaxEffectMessage, expected: TaxEffect) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxLinesOf({ effect: effectFixture });
        });

        it('should return its effect', () => {
          expect(result).toMatchObject([{ effect: expected }]);
        });
      });
    },
  );

  describe.each<[UntaxedCategory, UntaxedCategoryMessage]>([
    [UntaxedCategory.exempt, UntaxedCategoryMessage.UNTAXED_CATEGORY_EXEMPT],
    [UntaxedCategory.export, UntaxedCategoryMessage.UNTAXED_CATEGORY_EXPORT],
    [
      UntaxedCategory.intraCommunity,
      UntaxedCategoryMessage.UNTAXED_CATEGORY_INTRA_COMMUNITY,
    ],
    [
      UntaxedCategory.outOfScope,
      UntaxedCategoryMessage.UNTAXED_CATEGORY_OUT_OF_SCOPE,
    ],
    [
      UntaxedCategory.reverseCharge,
      UntaxedCategoryMessage.UNTAXED_CATEGORY_REVERSE_CHARGE,
    ],
    [
      UntaxedCategory.zeroRated,
      UntaxedCategoryMessage.UNTAXED_CATEGORY_ZERO_RATED,
    ],
  ])(
    'having the untaxed category %s',
    (expected: UntaxedCategory, categoryFixture: UntaxedCategoryMessage) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const untaxed: UntaxedTreatmentMessage = {
            category: categoryFixture,
            reason: 'reason',
            reasonCode: undefined,
          };

          result = buildTaxLinesOf({
            treatment: { $case: 'untaxed', untaxed },
          });
        });

        it('should return its category', () => {
          expect(result).toMatchObject([
            {
              rate: null,
              untaxed: {
                category: expected,
                reason: 'reason',
                reasonCode: null,
              },
            },
          ]);
        });
      });
    },
  );

  describe('having an effect that the contract does not have', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildTaxLinesOf({ effect: TaxEffectMessage.UNRECOGNIZED });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an Error', () => {
        expect(thrown).toStrictEqual(
          new Error('The tax service answered without a known tax effect'),
        );
      });
    });
  });
});
