import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';

const DECIMAL_BASE: bigint = 10n;

export function buildFractionFromDecimal(decimal: Decimal): Fraction {
  return buildFraction(decimal.value, DECIMAL_BASE ** BigInt(decimal.decimals));
}
