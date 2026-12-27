import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { buildAmount } from './buildAmount.js';

/** Every amount has the decimals of the sum. */
export function sumDecimals(
  amounts: readonly Decimal[],
  decimals: number,
): Decimal {
  return buildAmount(
    amounts.reduce(
      (sum: bigint, { value }: Decimal): bigint => sum + value,
      0n,
    ),
    decimals,
  );
}
