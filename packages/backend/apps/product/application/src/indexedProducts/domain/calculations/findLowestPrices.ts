import { type IndexedProductPrice } from '../models/IndexedProductPrice.js';
import { isLowerPriceAmount } from './isLowerPriceAmount.js';

export function findLowestPrices(
  prices: readonly IndexedProductPrice[],
): IndexedProductPrice[] {
  const lowestPriceByCurrencyCode: Map<string, IndexedProductPrice> = new Map();

  for (const { currencyCode, decimals, value } of prices) {
    const lowestPrice: IndexedProductPrice | undefined =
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
    (price: IndexedProductPrice, otherPrice: IndexedProductPrice): number =>
      price.currencyCode.localeCompare(otherPrice.currencyCode),
  );
}
