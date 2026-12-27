import { beforeAll, describe, expect, it } from 'vitest';

import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { TaxRateType } from '../../../taxRules/domain/models/TaxRateType.js';
import { type TaxTreatment } from '../../../taxRules/domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type Fraction } from '../models/Fraction.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxSegment } from '../models/TaxSegment.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFraction } from './buildFraction.js';
import { holdBracketRates } from './holdBracketRates.js';

const TAX_FIXTURE: Tax = TaxScheduleFixtures.buildTax('tax');
const JUMP_FIXTURE: Fraction = buildFraction(50n);

function buildBrackets(
  mode: TaxBracketMode,
  rateIncludesItself: boolean = false,
): TaxTreatment {
  return TaxScheduleFixtures.buildPercentage('0', {
    rate: {
      brackets: [
        { from: buildDecimal('0'), rate: buildDecimal('0') },
        { from: buildDecimal('50'), rate: buildDecimal('0.2') },
      ],
      currencyCode: 'eur',
      mode,
      type: TaxRateType.brackets,
    },
    rateIncludesItself,
  });
}

function buildApplied(treatment: TaxTreatment): AppliedTaxRule {
  return {
    tax: TAX_FIXTURE,
    taxRule: TaxScheduleFixtures.buildTaxRule('tax', 'general', treatment),
  };
}

function buildPart(rate: string, base: Fraction): TaxPart {
  return {
    amount: ZERO_LINEAR_FUNCTION,
    base: buildConstantFunction(base),
    treatment: { rate: buildDecimal(rate), type: AppliedTaxTreatmentType.rate },
  };
}

function buildSegments(
  partBefore: TaxPart,
  partAfter: TaxPart,
): [TaxSegment, TaxSegment] {
  return [
    {
      partsByTaxId: new Map([[TAX_FIXTURE.id, [partBefore]]]),
      range: { from: null, to: JUMP_FIXTURE },
    },
    {
      partsByTaxId: new Map([[TAX_FIXTURE.id, [partAfter]]]),
      range: { from: JUMP_FIXTURE, to: null },
    },
  ];
}

const SEGMENTS_FIXTURE: [TaxSegment, TaxSegment] = buildSegments(
  buildPart('0', JUMP_FIXTURE),
  buildPart('0.2', JUMP_FIXTURE),
);

describe(holdBracketRates, () => {
  describe.each<[string, TaxTreatment, [TaxSegment, TaxSegment], TaxTreatment]>(
    [
      [
        'brackets for the whole base that reach a threshold',
        buildBrackets(TaxBracketMode.whole),
        SEGMENTS_FIXTURE,
        TaxScheduleFixtures.buildPercentage('0.2'),
      ],
      [
        'brackets for the whole base, with a rate that includes itself, that reach a threshold',
        buildBrackets(TaxBracketMode.whole, true),
        buildSegments(
          buildPart('0', JUMP_FIXTURE),
          buildPart('0.2', buildFraction(125n, 2n)),
        ),
        TaxScheduleFixtures.buildPercentage('0.2', {
          rateIncludesItself: true,
        }),
      ],
    ],
  )(
    'having a tax rule with %s',
    (
      _: string,
      treatmentFixture: TaxTreatment,
      segmentsFixture: [TaxSegment, TaxSegment],
      expected: TaxTreatment,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = holdBracketRates(
            [buildApplied(treatmentFixture)],
            ...segmentsFixture,
          );
        });

        it('should return the tax rule with the rate after the jump', () => {
          expect(result).toStrictEqual([buildApplied(expected)]);
        });
      });
    },
  );

  describe.each<[string, TaxTreatment, [TaxSegment, TaxSegment]]>([
    [
      'brackets for the whole base that keep their rate',
      buildBrackets(TaxBracketMode.whole),
      buildSegments(
        buildPart('0.2', JUMP_FIXTURE),
        buildPart('0.2', JUMP_FIXTURE),
      ),
    ],
    [
      'brackets for the whole base whose base jumps',
      buildBrackets(TaxBracketMode.whole),
      buildSegments(
        buildPart('0', JUMP_FIXTURE),
        buildPart('0.2', buildFraction(55n)),
      ),
    ],
    [
      'brackets for slices of the base',
      buildBrackets(TaxBracketMode.slice),
      SEGMENTS_FIXTURE,
    ],
    [
      'a flat rate',
      TaxScheduleFixtures.buildPercentage('0.2'),
      SEGMENTS_FIXTURE,
    ],
    [
      'a treatment that follows the items',
      { type: TaxTreatmentType.followItems },
      SEGMENTS_FIXTURE,
    ],
    [
      'brackets for the whole base, and segments without the tax',
      buildBrackets(TaxBracketMode.whole),
      [
        { partsByTaxId: new Map(), range: { from: null, to: JUMP_FIXTURE } },
        { partsByTaxId: new Map(), range: { from: JUMP_FIXTURE, to: null } },
      ],
    ],
    [
      'brackets for the whole base, and a segment without a start',
      buildBrackets(TaxBracketMode.whole),
      [
        SEGMENTS_FIXTURE[0],
        { ...SEGMENTS_FIXTURE[1], range: { from: null, to: null } },
      ],
    ],
  ])(
    'having a tax rule with %s',
    (
      _: string,
      treatmentFixture: TaxTreatment,
      segmentsFixture: [TaxSegment, TaxSegment],
    ) => {
      describe('when called', () => {
        let appliedFixture: AppliedTaxRule;
        let result: AppliedTaxRule[];

        beforeAll(() => {
          appliedFixture = buildApplied(treatmentFixture);

          result = holdBracketRates([appliedFixture], ...segmentsFixture);
        });

        it('should return the same tax rule', () => {
          expect(result[0]).toBe(appliedFixture);
        });
      });
    },
  );
});
