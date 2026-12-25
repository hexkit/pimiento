import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';

export function buildProductHref(storeId: string, productId: string): string {
  return `${buildStoreSectionHref(storeId, 'products')}/${encodeURIComponent(productId)}`;
}
