import { type ProductTermKind } from '../models/ProductTerm.ts';

const TERM_COLLECTIONS: Readonly<Record<ProductTermKind, string>> = {
  tag: 'product-tags',
  type: 'product-types',
};

function buildStoreApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}`;
}

export function buildProductsApiPath(storeId: string): string {
  return `${buildStoreApiPath(storeId)}/products`;
}

export function buildProductVariantsApiPath(
  storeId: string,
  productId: string,
): string {
  return `${buildProductsApiPath(storeId)}/${encodeURIComponent(productId)}/variants`;
}

export function buildProductOptionsApiPath(storeId: string): string {
  return `${buildStoreApiPath(storeId)}/product-options`;
}

export function buildProductCategoriesApiPath(storeId: string): string {
  return `${buildStoreApiPath(storeId)}/product-categories`;
}

export function buildProductTermsApiPath(
  storeId: string,
  kind: ProductTermKind,
): string {
  return `${buildStoreApiPath(storeId)}/${TERM_COLLECTIONS[kind]}`;
}
