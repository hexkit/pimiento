import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';

export function buildStockLocationHref(
  storeId: string,
  stockLocationId: string,
): string {
  return `${buildStoreSectionHref(storeId, 'stock-locations')}/${encodeURIComponent(stockLocationId)}`;
}
