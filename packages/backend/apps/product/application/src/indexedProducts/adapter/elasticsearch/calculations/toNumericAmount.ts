import { type PriceAmount } from '../../../domain/models/PriceAmount.js';

export function toNumericAmount({ decimals, value }: PriceAmount): number {
  return Number(`${value.toString()}e-${decimals.toString()}`);
}
