import { type MoneyAmount } from '../models/MoneyAmount.js';
import { isTooLargeAmount } from './isTooLargeAmount.js';

export function omitTooLargeAmount(
  amount: MoneyAmount | null,
): MoneyAmount | null {
  return isTooLargeAmount(amount) ? null : amount;
}
