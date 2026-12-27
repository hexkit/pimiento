import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { buildAmount } from './buildAmount.js';

/** Both amounts have the same decimals. */
export function subtractDecimals(first: Decimal, second: Decimal): Decimal {
  return buildAmount(first.value - second.value, first.decimals);
}
