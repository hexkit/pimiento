import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { type TaxCalculation } from '../../../taxes/domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../taxes/domain/models/TaxCalculationType.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { type TaxLine } from '../../../taxes/domain/models/TaxLine.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { CartIssue } from '../models/CartIssue.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { applyTaxes } from './applyTaxes.js';

const TAXED_ON_FIXTURE: string = '2026-12-31';

function buildCalculation(
  taxLines: readonly TaxLine[],
  totalValue: bigint,
): TaxCalculation {
  return {
    taxLines,
    total: { decimals: 2, value: totalValue },
    type: TaxCalculationType.calculated,
  };
}

describe(applyTaxes, () => {
  describe('having prices that include a tax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = applyTaxes(
          ResolvedCartFixtures.withOrigins,
          buildCalculation(
            [TaxFixtures.anyItemLine, TaxFixtures.anyShippingMethodLine],
            2595n,
          ),
          TAXED_ON_FIXTURE,
        );
      });

      it('should return the cart with the tax and the total', () => {
        expect(result).toStrictEqual(ResolvedCartFixtures.withTaxes);
      });
    });
  });

  describe('having prices that do not include a tax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = applyTaxes(
          { ...ResolvedCartFixtures.withOrigins, pricesIncludeTax: false },
          buildCalculation(
            [
              {
                ...TaxFixtures.anyItemLine,
                amount: { decimals: 2, value: 441n },
                isIncluded: false,
                taxableAmount: { decimals: 2, value: 2100n },
              },
            ],
            3036n,
          ),
          TAXED_ON_FIXTURE,
        );
      });

      it('should return the tax and a total above the subtotals', () => {
        expect(result).toMatchObject({
          itemsSubtotal: { decimals: 2, value: 2100n },
          shippingSubtotal: { decimals: 2, value: 495n },
          taxes: [
            {
              amount: { decimals: 2, value: 441n },
              isIncluded: false,
              taxableAmount: { decimals: 2, value: 2100n },
            },
          ],
          total: { decimals: 2, value: 3036n },
        });
      });
    });
  });

  describe('having two rates and a fee of the whole order', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = applyTaxes(
          ResolvedCartFixtures.withOrigins,
          buildCalculation(
            [
              TaxFixtures.anyItemLine,
              {
                ...TaxFixtures.anyShippingMethodLine,
                rate: { decimals: 2, value: 4n },
              },
              {
                ...TaxFixtures.anyItemLine,
                amount: { decimals: 2, value: 100n },
                effect: TaxEffect.charge,
                isIncluded: false,
                itemId: null,
                name: 'Retail delivery fee',
                rate: null,
                taxId: 'fee',
              },
            ],
            2695n,
          ),
          TAXED_ON_FIXTURE,
        );
      });

      it('should return an entry for each, and a total with the fee', () => {
        expect(result).toMatchObject({
          taxes: [
            { name: 'IVA', rate: { decimals: 2, value: 21n } },
            { name: 'IVA', rate: { decimals: 2, value: 4n } },
            { name: 'Retail delivery fee', rate: null },
          ],
          total: { decimals: 2, value: 2695n },
        });
      });
    });
  });

  describe('having a store without taxes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = applyTaxes(
          ResolvedCartFixtures.withOrigins,
          buildCalculation([], 2595n),
          TAXED_ON_FIXTURE,
        );
      });

      it('should return an empty list of taxes and the total', () => {
        expect(result).toMatchObject({
          issues: [],
          taxes: [],
          total: { decimals: 2, value: 2595n },
        });
      });
    });
  });

  describe.each<[string, TaxCalculation, CartIssue]>([
    [
      'an address that is incomplete',
      { type: TaxCalculationType.addressIncomplete },
      CartIssue.addressIncomplete,
    ],
    [
      'taxes that are unknown',
      { type: TaxCalculationType.unknown },
      CartIssue.taxesUnknown,
    ],
    [
      'a total that is too large',
      buildCalculation([], BigInt(Number.MAX_SAFE_INTEGER) + 1n),
      CartIssue.amountTooLarge,
    ],
    ...['amount', 'taxableAmount'].map(
      (field: string): [string, TaxCalculation, CartIssue] => {
        const amount: MoneyAmount = {
          decimals: 2,
          value: BigInt(Number.MAX_SAFE_INTEGER) + 1n,
        };

        return [
          `a tax whose ${field} is too large`,
          buildCalculation(
            [{ ...TaxFixtures.anyItemLine, [field]: amount }],
            2595n,
          ),
          CartIssue.amountTooLarge,
        ];
      },
    ),
  ])(
    'having %s',
    (
      _: string,
      calculationFixture: TaxCalculation,
      expectedIssue: CartIssue,
    ) => {
      describe('when called', () => {
        let result: ResolvedCart;

        beforeAll(() => {
          result = applyTaxes(
            ResolvedCartFixtures.withOrigins,
            calculationFixture,
            TAXED_ON_FIXTURE,
          );
        });

        it('should return the issue, no taxes, and no total', () => {
          expect(result).toStrictEqual({
            ...ResolvedCartFixtures.withOrigins,
            issues: [expectedIssue],
          });
        });
      });
    },
  );
});
