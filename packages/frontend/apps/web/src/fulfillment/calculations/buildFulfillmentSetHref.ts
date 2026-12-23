import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';

export function buildFulfillmentSetHref(
  storeId: string,
  fulfillmentSetId: string,
): string {
  return `${buildStoreSectionHref(storeId, 'fulfillment-sets')}/${encodeURIComponent(fulfillmentSetId)}`;
}
