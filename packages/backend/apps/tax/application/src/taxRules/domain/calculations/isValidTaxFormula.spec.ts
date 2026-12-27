import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { TaxFormulaFixtures } from '../fixtures/TaxFormulaFixtures.js';
import { TaxBracketMode } from '../models/TaxBracketMode.js';
import { type TaxBracketsRate } from '../models/TaxBracketsRate.js';
import { type TaxFormula } from '../models/TaxFormula.js';
import { type TaxPercentageFormula } from '../models/TaxPercentageFormula.js';
import { TaxRateType } from '../models/TaxRateType.js';
import { isValidTaxFormula } from './isValidTaxFormula.js';

const MALFORMED_DECIMAL_FIXTURE: Decimal = { decimals: 9, value: 1n };
const ONE_FIXTURE: Decimal = { decimals: 0, value: 1n };
const ZERO_FIXTURE: Decimal = { decimals: 0, value: 0n };

function buildBracketsFormula(
  properties: Partial<TaxBracketsRate>,
): TaxPercentageFormula {
  return {
    ...TaxFormulaFixtures.withTypePercentageAndBrackets,
    rate: {
      brackets: [
        { from: ZERO_FIXTURE, rate: ZERO_FIXTURE },
        { from: ONE_FIXTURE, rate: { decimals: 2, value: 4n } },
      ],
      currencyCode: 'usd',
      mode: TaxBracketMode.whole,
      type: TaxRateType.brackets,
      ...properties,
    },
  };
}

function buildFlatFormula(
  rate: Decimal,
  rateIncludesItself: boolean,
): TaxPercentageFormula {
  return {
    ...TaxFormulaFixtures.withTypePercentage,
    rate: { rate, type: TaxRateType.flat },
    rateIncludesItself,
  };
}

describe(isValidTaxFormula, () => {
  describe.each<[string, TaxFormula, boolean]>([
    ['an order fee', TaxFormulaFixtures.withTypeOrderFee, true],
    [
      'an order fee with a malformed amount',
      {
        ...TaxFormulaFixtures.withTypeOrderFee,
        amount: MALFORMED_DECIMAL_FIXTURE,
      },
      false,
    ],
    [
      'an order fee with an uppercase currency',
      { ...TaxFormulaFixtures.withTypeOrderFee, currencyCode: 'USD' },
      false,
    ],
    ['a unit formula', TaxFormulaFixtures.withTypeUnit, true],
    [
      'a unit formula without an attribute',
      { ...TaxFormulaFixtures.withTypeUnit, unitsAttributeKey: null },
      true,
    ],
    [
      'a unit formula with a blank attribute',
      { ...TaxFormulaFixtures.withTypeUnit, unitsAttributeKey: ' ' },
      false,
    ],
    [
      'a unit formula with a malformed amount',
      { ...TaxFormulaFixtures.withTypeUnit, amount: MALFORMED_DECIMAL_FIXTURE },
      false,
    ],
    [
      'a unit formula with an uppercase currency',
      { ...TaxFormulaFixtures.withTypeUnit, currencyCode: 'EUR' },
      false,
    ],
    ['a percentage', TaxFormulaFixtures.withTypePercentage, true],
    [
      'a percentage with a malformed rate',
      buildFlatFormula(MALFORMED_DECIMAL_FIXTURE, false),
      false,
    ],
    [
      'a percentage with a blank deduction attribute',
      { ...TaxFormulaFixtures.withTypePercentage, deductionAttributeKey: '' },
      false,
    ],
    [
      'a percentage with a malformed multiplier',
      {
        ...TaxFormulaFixtures.withTypePercentage,
        baseMultiplier: MALFORMED_DECIMAL_FIXTURE,
      },
      false,
    ],
    ['a rate of 100%', buildFlatFormula(ONE_FIXTURE, false), true],
    [
      'a rate of 100% that includes itself',
      buildFlatFormula(ONE_FIXTURE, true),
      false,
    ],
    ['brackets', buildBracketsFormula({}), true],
    ['no brackets', buildBracketsFormula({ brackets: [] }), false],
    [
      'brackets with an uppercase currency',
      buildBracketsFormula({ currencyCode: 'USD' }),
      false,
    ],
    [
      'brackets that do not start at zero',
      buildBracketsFormula({
        brackets: [{ from: ONE_FIXTURE, rate: ZERO_FIXTURE }],
      }),
      false,
    ],
    [
      'brackets that do not ascend',
      buildBracketsFormula({
        brackets: [
          { from: ZERO_FIXTURE, rate: ZERO_FIXTURE },
          { from: ONE_FIXTURE, rate: ZERO_FIXTURE },
          { from: { decimals: 1, value: 10n }, rate: ZERO_FIXTURE },
        ],
      }),
      false,
    ],
    [
      'a bracket with a malformed rate',
      buildBracketsFormula({
        brackets: [{ from: ZERO_FIXTURE, rate: MALFORMED_DECIMAL_FIXTURE }],
      }),
      false,
    ],
  ])(
    'having %s',
    (_: string, formulaFixture: TaxFormula, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxFormula(formulaFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
