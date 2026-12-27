import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { type Fraction } from '../models/Fraction.js';
import { buildAmount } from './buildAmount.js';

const DECIMAL_BASE: bigint = 10n;

function shouldRoundUp(
  units: bigint,
  remainder: bigint,
  denominator: bigint,
  mode: TaxRoundingMode,
): boolean {
  switch (mode) {
    case TaxRoundingMode.down:
      return false;
    case TaxRoundingMode.halfEven:
      return (
        2n * remainder > denominator ||
        (2n * remainder === denominator && units % 2n === 1n)
      );
    case TaxRoundingMode.halfUp:
      return 2n * remainder >= denominator;
    case TaxRoundingMode.up:
      return remainder > 0n;
  }
}

/** Negative numbers round as the positive ones do, away from or to zero. */
export function roundFraction(
  fraction: Fraction,
  decimals: number,
  mode: TaxRoundingMode,
): Decimal {
  const isNegative: boolean = fraction.numerator < 0n;
  const scaledNumerator: bigint =
    (isNegative ? -fraction.numerator : fraction.numerator) *
    DECIMAL_BASE ** BigInt(decimals);
  const units: bigint = scaledNumerator / fraction.denominator;
  const roundedUnits: bigint = shouldRoundUp(
    units,
    scaledNumerator % fraction.denominator,
    fraction.denominator,
    mode,
  )
    ? units + 1n
    : units;

  return buildAmount(isNegative ? -roundedUnits : roundedUnits, decimals);
}
