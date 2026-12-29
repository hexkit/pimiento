import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { taxItemSegments } from '../data/taxItemSegments.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';

export function buildTaxItemHref(
  storeId: string,
  kind: TaxItemKind,
  id: string,
): string {
  return `${buildStoreSectionHref(storeId, taxItemSegments[kind])}/${encodeURIComponent(id)}`;
}
