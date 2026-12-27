import { type Decimal } from '../models/Decimal.js';

const MAXIMUM_DECIMALS: number = 8;

export function isValidDecimal(decimal: Decimal): boolean {
  return (
    decimal.value >= 0n &&
    Number.isInteger(decimal.decimals) &&
    decimal.decimals >= 0 &&
    decimal.decimals <= MAXIMUM_DECIMALS
  );
}
