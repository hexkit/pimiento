import { buildFulfillmentSetHref } from './buildFulfillmentSetHref.ts';

export function buildServiceZoneHref(
  storeId: string,
  fulfillmentSetId: string,
  serviceZoneId: string,
): string {
  return `${buildFulfillmentSetHref(storeId, fulfillmentSetId)}/service-zones/${encodeURIComponent(serviceZoneId)}`;
}
