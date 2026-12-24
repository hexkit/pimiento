export function buildPriceRegionsApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/price-regions`;
}
