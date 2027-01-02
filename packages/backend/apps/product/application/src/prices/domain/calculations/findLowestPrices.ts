import { type LowestPrice } from '../models/LowestPrice.js';
import { isLowerPriceAmount } from './isLowerPriceAmount.js';

export function findLowestPrices(
  prices: readonly LowestPrice[],
): LowestPrice[] {
  const lowestPriceByCurrencyCode: Map<string, LowestPrice> = new Map();

  for (const { currencyCode, decimals, value } of prices) {
    const lowestPrice: LowestPrice | undefined =
      lowestPriceByCurrencyCode.get(currencyCode);

    if (
      lowestPrice === undefined ||
      isLowerPriceAmount({ decimals, value }, lowestPrice)
    ) {
      lowestPriceByCurrencyCode.set(currencyCode, {
        currencyCode,
        decimals,
        value,
      });
    }
  }

  return [...lowestPriceByCurrencyCode.values()].sort(
    (price: LowestPrice, otherPrice: LowestPrice): number =>
      price.currencyCode.localeCompare(otherPrice.currencyCode),
  );
}
