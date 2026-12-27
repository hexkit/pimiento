import { beforeAll, describe, expect, it } from 'vitest';

import { NET_AMOUNT_FUNCTION } from '../data/netAmountFunction.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFraction } from './buildFraction.js';
import { creditTaxParts } from './creditTaxParts.js';

function buildPart(amount: bigint): TaxPart {
  return {
    amount: buildConstantFunction(buildFraction(amount)),
    base: ZERO_LINEAR_FUNCTION,
    treatment: { type: AppliedTaxTreatmentType.fixed },
  };
}

describe(creditTaxParts, () => {
  describe.each<[string, bigint[], bigint, bigint[]]>([
    ['a credit below the first part', [30n, 10n], 5n, [25n, 10n]],
    ['a credit that reaches the second part', [30n, 10n], 35n, [0n, 5n]],
    ['a credit above every part', [30n, 10n], 50n, [0n, 0n]],
  ])(
    'having %s',
    (
      _: string,
      amountsFixture: bigint[],
      creditFixture: bigint,
      expected: bigint[],
    ) => {
      describe('when called', () => {
        let result: TaxPartsSegment[];

        beforeAll(() => {
          result = creditTaxParts(
            {
              parts: amountsFixture.map(buildPart),
              range: { from: null, to: null },
            },
            buildConstantFunction(buildFraction(creditFixture)),
          );
        });

        it('should return the parts less the credit, never below zero', () => {
          expect(result).toStrictEqual([
            { parts: expected.map(buildPart), range: { from: null, to: null } },
          ]);
        });
      });
    },
  );

  describe('having a part that rises above the credit', () => {
    describe('when called', () => {
      let result: TaxPartsSegment[];

      beforeAll(() => {
        result = creditTaxParts(
          {
            parts: [{ ...buildPart(0n), amount: NET_AMOUNT_FUNCTION }],
            range: { from: null, to: null },
          },
          buildConstantFunction(buildFraction(40n)),
        );
      });

      it('should split the range where it does', () => {
        expect(
          result.map((segment: TaxPartsSegment): unknown => segment.range),
        ).toStrictEqual([
          { from: null, to: buildFraction(40n) },
          { from: buildFraction(40n), to: null },
        ]);
      });
    });
  });
});
