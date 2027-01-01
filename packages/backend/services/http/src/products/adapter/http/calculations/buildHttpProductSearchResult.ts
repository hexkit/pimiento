import { type ProductSearchResult } from '@pimiento/backend-http';
import { type IndexedProduct } from '@pimiento/backend-product-grpc';
import { type Store } from '@pimiento/backend-store-store-grpc';

import { buildHttpStore } from '../../../../stores/adapter/http/calculations/buildHttpStore.js';
import { buildHttpLowestPrice } from './buildHttpLowestPrice.js';

export function buildHttpProductSearchResult(
  indexedProduct: IndexedProduct,
  store: Store,
): ProductSearchResult {
  return {
    description: indexedProduct.description ?? null,
    handle: indexedProduct.handle,
    id: indexedProduct.id,
    prices: indexedProduct.lowestPrices.map(buildHttpLowestPrice),
    store: buildHttpStore({ store }),
    subtitle: indexedProduct.subtitle ?? null,
    thumbnail: indexedProduct.thumbnail ?? null,
    title: indexedProduct.title,
  };
}
