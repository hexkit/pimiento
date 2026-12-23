import { type HttpOperation } from '../../http/models/HttpOperation.js';

const FULFILLMENT_SETS_PATH: string = '/v1/stores/{storeId}/fulfillment-sets';
const FULFILLMENT_SET_PATH: string = `${FULFILLMENT_SETS_PATH}/{fulfillmentSetId}`;
const SERVICE_ZONES_PATH: string = `${FULFILLMENT_SET_PATH}/service-zones`;
const SERVICE_ZONE_PATH: string = `${SERVICE_ZONES_PATH}/{serviceZoneId}`;
const GEO_ZONES_PATH: string = `${SERVICE_ZONE_PATH}/geo-zones`;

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
