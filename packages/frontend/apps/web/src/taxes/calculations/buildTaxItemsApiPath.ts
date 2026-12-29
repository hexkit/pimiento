import { type TaxItemKind } from '../models/TaxItemKind.ts';

const API_SEGMENTS: Readonly<Record<TaxItemKind, string>> = {
  tax: 'taxes',
  taxRequirement: 'tax-requirements',
  taxZone: 'tax-zones',
};

export function buildTaxItemsApiPath(
  storeId: string,
  kind: TaxItemKind,
): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/${API_SEGMENTS[kind]}`;
}
