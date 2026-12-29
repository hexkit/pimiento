import { buildTaxItemsApiPath } from './buildTaxItemsApiPath.ts';

export function buildTaxRulesApiPath(storeId: string, taxId: string): string {
  return `${buildTaxItemsApiPath(storeId, 'tax')}/${encodeURIComponent(taxId)}/tax-rules`;
}
