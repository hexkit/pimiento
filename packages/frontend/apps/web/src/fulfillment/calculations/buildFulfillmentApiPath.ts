export function buildFulfillmentSetsApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/fulfillment-sets`;
}

export function buildServiceZonesApiPath(
  storeId: string,
  fulfillmentSetId: string,
): string {
  return `${buildFulfillmentSetsApiPath(storeId)}/${encodeURIComponent(fulfillmentSetId)}/service-zones`;
}

export function buildGeoZonesApiPath(
  storeId: string,
  fulfillmentSetId: string,
  serviceZoneId: string,
): string {
  return `${buildServiceZonesApiPath(storeId, fulfillmentSetId)}/${encodeURIComponent(serviceZoneId)}/geo-zones`;
}
