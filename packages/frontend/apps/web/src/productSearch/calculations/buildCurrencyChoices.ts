import {
  type ProductSearchResult,
  type ProductVariantPrice,
} from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';

/** The currencies the shopper can tell apart: those of the products shown. */
export function buildCurrencyChoices(
  selectedCurrencyCode: string,
  products: readonly ProductSearchResult[],
): SelectChoice[] {
  const currencyCodes: Set<string> = new Set([
    defaultSearchCriteria.currencyCode,
    selectedCurrencyCode,
    ...products.flatMap((product: ProductSearchResult): string[] =>
      product.prices.map(
        (price: ProductVariantPrice): string => price.currencyCode,
      ),
    ),
  ]);

  return [...currencyCodes]
    .sort((code: string, otherCode: string): number =>
      code.localeCompare(otherCode),
    )
    .map((code: string): SelectChoice => ({
      label: code.toUpperCase(),
      value: code,
    }));
}
