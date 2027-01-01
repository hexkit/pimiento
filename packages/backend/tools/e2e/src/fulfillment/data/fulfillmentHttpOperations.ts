import { type HttpOperation } from '../../http/models/HttpOperation.js';

const FULFILLMENT_SETS_PATH: string = '/v1/stores/{storeId}/fulfillment-sets';
const FULFILLMENT_SET_PATH: string = `${FULFILLMENT_SETS_PATH}/{fulfillmentSetId}`;
const SERVICE_ZONES_PATH: string = `${FULFILLMENT_SET_PATH}/service-zones`;
const SERVICE_ZONE_PATH: string = `${SERVICE_ZONES_PATH}/{serviceZoneId}`;
const GEO_ZONES_PATH: string = `${SERVICE_ZONE_PATH}/geo-zones`;
const SHIPPING_PROFILES_PATH: string = '/v1/stores/{storeId}/shipping-profiles';
const SHIPPING_PROFILE_PATH: string = `${SHIPPING_PROFILES_PATH}/{shippingProfileId}`;
const STOCK_LOCATIONS_PATH: string = '/v1/stores/{storeId}/stock-locations';
const STOCK_LOCATION_PATH: string = `${STOCK_LOCATIONS_PATH}/{stockLocationId}`;
const SHIPPING_OPTIONS_PATH: string = `${SHIPPING_PROFILE_PATH}/shipping-options`;
const SHIPPING_OPTION_PATH: string = `${SHIPPING_OPTIONS_PATH}/{shippingOptionId}`;

export const addGeoZonesOperation: HttpOperation = {
  method: 'POST',
  path: GEO_ZONES_PATH,
};

export const addServiceZoneOperation: HttpOperation = {
  method: 'POST',
  path: SERVICE_ZONES_PATH,
};

export const createFulfillmentSetOperation: HttpOperation = {
  method: 'POST',
  path: FULFILLMENT_SETS_PATH,
};

export const deleteFulfillmentSetOperation: HttpOperation = {
  method: 'DELETE',
  path: FULFILLMENT_SET_PATH,
};

export const deleteGeoZoneOperation: HttpOperation = {
  method: 'DELETE',
  path: `${GEO_ZONES_PATH}/{geoZoneId}`,
};

export const deleteServiceZoneOperation: HttpOperation = {
  method: 'DELETE',
  path: SERVICE_ZONE_PATH,
};

export const searchFulfillmentSetsOperation: HttpOperation = {
  method: 'GET',
  path: FULFILLMENT_SETS_PATH,
};

export const searchGeoZonesOperation: HttpOperation = {
  method: 'GET',
  path: GEO_ZONES_PATH,
};

export const searchServiceZonesOperation: HttpOperation = {
  method: 'GET',
  path: SERVICE_ZONES_PATH,
};

export const createShippingProfileOperation: HttpOperation = {
  method: 'POST',
  path: SHIPPING_PROFILES_PATH,
};

export const deleteShippingProfileOperation: HttpOperation = {
  method: 'DELETE',
  path: SHIPPING_PROFILE_PATH,
};

export const searchShippingProfilesOperation: HttpOperation = {
  method: 'GET',
  path: SHIPPING_PROFILES_PATH,
};

export const updateShippingProfileOperation: HttpOperation = {
  method: 'PATCH',
  path: SHIPPING_PROFILE_PATH,
};

export const createShippingOptionOperation: HttpOperation = {
  method: 'POST',
  path: SHIPPING_OPTIONS_PATH,
};

export const deleteShippingOptionOperation: HttpOperation = {
  method: 'DELETE',
  path: SHIPPING_OPTION_PATH,
};

export const searchShippingOptionsOperation: HttpOperation = {
  method: 'GET',
  path: SHIPPING_OPTIONS_PATH,
};

export const updateShippingOptionOperation: HttpOperation = {
  method: 'PATCH',
  path: SHIPPING_OPTION_PATH,
};

export const createStockLocationOperation: HttpOperation = {
  method: 'POST',
  path: STOCK_LOCATIONS_PATH,
};

export const deleteStockLocationOperation: HttpOperation = {
  method: 'DELETE',
  path: STOCK_LOCATION_PATH,
};

export const searchStockLocationsOperation: HttpOperation = {
  method: 'GET',
  path: STOCK_LOCATIONS_PATH,
};

export const updateStockLocationOperation: HttpOperation = {
  method: 'PATCH',
  path: STOCK_LOCATION_PATH,
};

export const updateFulfillmentSetOperation: HttpOperation = {
  method: 'PATCH',
  path: FULFILLMENT_SET_PATH,
};
