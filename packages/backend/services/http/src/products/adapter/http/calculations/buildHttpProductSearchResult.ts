import {
  type ProductSearchResult,
  type ProductVariantPrice,
} from '@pimiento/backend-http';
import {
  type IndexedProduct,
  type IndexedProductPrice,
} from '@pimiento/backend-product-grpc';
import { type Store } from '@pimiento/backend-store-store-grpc';

import { buildHttpStore } from '../../../../stores/adapter/http/calculations/buildHttpStore.js';

export function buildHttpProductSearchResult(
  indexedProduct: IndexedProduct,
  store: Store,
): ProductSearchResult {
  return {
    description: indexedProduct.description ?? null,
    handle: indexedProduct.handle,
    id: indexedProduct.id,
    prices: indexedProduct.lowestPrices.map(buildHttpPrice),
    store: buildHttpStore({ store }),
    subtitle: indexedProduct.subtitle ?? null,
    thumbnail: indexedProduct.thumbnail ?? null,
    title: indexedProduct.title,
  };
}

function buildHttpPrice({
  amount,
  currencyCode,
}: IndexedProductPrice): ProductVariantPrice {
  if (amount === undefined) {
    throw new Error('The product service answered a price without an amount');
  }

  return {
    currencyCode,
    decimals: amount.decimals,
    value: Number(amount.value),
  };
}
