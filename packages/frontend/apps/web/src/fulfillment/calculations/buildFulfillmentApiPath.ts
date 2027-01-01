export function buildFulfillmentSetsApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/fulfillment-sets`;
}

export function buildShippingProfilesApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/shipping-profiles`;
}

export function buildShippingOptionsApiPath(
  storeId: string,
  shippingProfileId: string,
): string {
  return `${buildShippingProfilesApiPath(storeId)}/${encodeURIComponent(shippingProfileId)}/shipping-options`;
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

export function buildStockLocationsApiPath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}/stock-locations`;
}
