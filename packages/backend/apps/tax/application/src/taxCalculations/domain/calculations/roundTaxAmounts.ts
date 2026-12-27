import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxRoundingLevel } from '../../../taxes/domain/models/TaxRoundingLevel.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type ExactTaxPart } from '../models/ExactTaxPart.js';
import { type Fraction } from '../models/Fraction.js';
import { allocateDecimal } from './allocateDecimal.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { groupBy } from './groupBy.js';
import { roundFraction } from './roundFraction.js';
import { serializeValue } from './serializeValue.js';
import { sumFractions } from './sumFractions.js';

interface ExactTaxAmount {
  amount: Fraction;
  part: ExactTaxPart;
}

function buildExactTaxAmounts(line: ExactTaxLine): ExactTaxAmount[] {
  return line.parts.map((part: ExactTaxPart): ExactTaxAmount => ({
    amount: evaluateLinearFunction(part.amount, line.netAmount),
    part,
  }));
}

function buildOrderKey({ part }: ExactTaxAmount): string {
  return serializeValue([part.tax.id, part.treatment]);
}

/**
 * The amount of each part of each line. A tax rounds once for each line, or
 * once for each of its rates in the lines that round together.
 */
export function roundTaxAmounts(
  lines: readonly ExactTaxLine[],
  decimals: number,
): Decimal[][] {
  const amountsByLine: ExactTaxAmount[][] = lines.map(buildExactTaxAmounts);
  const roundedAmounts: Map<ExactTaxAmount, Decimal> = new Map();

  function roundGroup(group: readonly ExactTaxAmount[], tax: Tax): void {
    const exactAmounts: Fraction[] = group.map(
      ({ amount }: ExactTaxAmount): Fraction => amount,
    );
    const total: Decimal = roundFraction(
      sumFractions(exactAmounts),
      decimals,
      tax.rounding.mode,
    );

    allocateDecimal(total, exactAmounts).forEach(
      (amount: Decimal, index: number): void => {
        const exactAmount: ExactTaxAmount | undefined = group[index];

        if (exactAmount !== undefined) {
          roundedAmounts.set(exactAmount, amount);
        }
      },
    );
  }

  function selectLevel(
    amounts: readonly ExactTaxAmount[],
    level: TaxRoundingLevel,
  ): ExactTaxAmount[] {
    return amounts.filter(
      ({ part }: ExactTaxAmount): boolean => part.tax.rounding.level === level,
    );
  }

  const groups: ExactTaxAmount[][] = [
    ...amountsByLine.flatMap((amounts: ExactTaxAmount[]): ExactTaxAmount[][] =>
      groupBy(
        selectLevel(amounts, TaxRoundingLevel.line),
        ({ part }: ExactTaxAmount): string => part.tax.id,
      ),
    ),
    ...groupBy(
      selectLevel(amountsByLine.flat(), TaxRoundingLevel.order),
      buildOrderKey,
    ),
  ];

  for (const group of groups) {
    const [first]: ExactTaxAmount[] = group;

    if (first !== undefined) {
      roundGroup(group, first.part.tax);
    }
  }

  return amountsByLine.map((amounts: ExactTaxAmount[]): Decimal[] =>
    amounts.map(
      (amount: ExactTaxAmount): Decimal =>
        roundedAmounts.get(amount) ?? { decimals, value: 0n },
    ),
  );
}
