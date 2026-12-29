export function buildTaxClassesApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/tax-classes`;
}
