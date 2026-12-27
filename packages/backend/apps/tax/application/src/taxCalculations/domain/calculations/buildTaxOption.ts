import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type AppliedTax } from '../models/AppliedTax.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type ExactTaxPart } from '../models/ExactTaxPart.js';
import { type Fraction } from '../models/Fraction.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { TaxNotice } from '../models/TaxNotice.js';
import { type TaxOption } from '../models/TaxOption.js';
import { allocateDecimal } from './allocateDecimal.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { groupBy } from './groupBy.js';
import { roundFraction } from './roundFraction.js';
import { subtractDecimals } from './subtractDecimals.js';
import { sumDecimals } from './sumDecimals.js';
import { sumFractions } from './sumFractions.js';

function sumAmounts(
  taxes: readonly AppliedTax[],
  decimals: number,
  isCounted: (tax: AppliedTax) => boolean,
): Decimal {
  return sumDecimals(
    taxes.filter(isCounted).map(({ amount }: AppliedTax): Decimal => amount),
    decimals,
  );
}

/** A tax is never charged on less than nothing. */
function evaluateBase(part: ExactTaxPart, netAmount: Fraction): Fraction {
  const base: Fraction = evaluateLinearFunction(part.base, netAmount);

  return base.numerator < 0n ? ZERO_FRACTION : base;
}

/** The taxable amounts of the parts of a tax add up to its rounded base. */
function roundTaxableAmounts(
  parts: readonly ExactTaxPart[],
  netAmount: Fraction,
  decimals: number,
): Decimal[] {
  const amountByPart: Map<ExactTaxPart, Decimal> = new Map(
    groupBy(parts, ({ tax }: ExactTaxPart): string => tax.id).flatMap(
      (taxParts: ExactTaxPart[]): [ExactTaxPart, Decimal][] => {
        const bases: Fraction[] = taxParts.map((part: ExactTaxPart): Fraction =>
          evaluateBase(part, netAmount),
        );
        const amounts: Decimal[] = allocateDecimal(
          roundFraction(sumFractions(bases), decimals, TaxRoundingMode.halfUp),
          bases,
        );

        return taxParts.map(
          (part: ExactTaxPart, index: number): [ExactTaxPart, Decimal] => [
            part,
            amounts[index] ?? { decimals, value: 0n },
          ],
        );
      },
    ),
  );

  return parts.map(
    (part: ExactTaxPart): Decimal =>
      amountByPart.get(part) ?? { decimals, value: 0n },
  );
}

/**
 * The amounts of a line from the rounded amounts of its parts. The amount sent
 * is kept, so the net amount takes the difference when it includes tax.
 */
export function buildTaxOption(
  { hasExactNetAmount, line, parts }: ExactTaxLine,
  taxAmounts: readonly Decimal[],
  assumptions: readonly TaxAssumption[],
  decimals: number,
): TaxOption {
  const lineAmount: Decimal = roundFraction(
    line.amount,
    decimals,
    TaxRoundingMode.halfUp,
  );
  const includedAmount: Decimal = sumDecimals(
    taxAmounts.filter(
      (_: Decimal, index: number): boolean => parts[index]?.isIncluded === true,
    ),
    decimals,
  );
  const netAmount: Decimal = subtractDecimals(lineAmount, includedAmount);
  const taxableAmounts: Decimal[] = roundTaxableAmounts(
    parts,
    buildFractionFromDecimal(netAmount),
    decimals,
  );
  const taxes: AppliedTax[] = parts.map(
    (
      { isIncluded, tax, taxRule, treatment }: ExactTaxPart,
      index: number,
    ): AppliedTax => ({
      amount: taxAmounts[index] ?? { decimals, value: 0n },
      effect: tax.effect,
      isIncluded,
      taxableAmount: taxableAmounts[index] ?? { decimals, value: 0n },
      taxId: tax.id,
      taxName: tax.name,
      taxRuleId: taxRule.id,
      treatment,
    }),
  );

  return {
    assumptions,
    grossAmount: sumDecimals(
      [
        netAmount,
        sumAmounts(
          taxes,
          decimals,
          ({ effect }: AppliedTax): boolean => effect === TaxEffect.charge,
        ),
      ],
      decimals,
    ),
    netAmount,
    notices: hasExactNetAmount ? [] : [TaxNotice.noExactNetAmount],
    taxes,
    withheldAmount: sumAmounts(
      taxes,
      decimals,
      ({ effect }: AppliedTax): boolean => effect === TaxEffect.withhold,
    ),
  };
}
