import { type Price } from '../../../prices/domain/models/Price.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { compareAmounts } from './compareAmounts.js';

export function findLowestPrice(
  prices: readonly Price[],
  currencyCode: string,
): MoneyAmount | null {
  let lowestPrice: MoneyAmount | null = null;

  for (const price of prices) {
    if (
      price.currencyCode === currencyCode &&
      (lowestPrice === null || compareAmounts(price, lowestPrice) < 0)
    ) {
      lowestPrice = { decimals: price.decimals, value: price.value };
    }
  }

  return lowestPrice;
}
