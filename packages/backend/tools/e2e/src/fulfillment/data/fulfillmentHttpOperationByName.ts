import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addGeoZonesOperation,
  addServiceZoneOperation,
  createFulfillmentSetOperation,
  deleteFulfillmentSetOperation,
  deleteGeoZoneOperation,
  deleteServiceZoneOperation,
  searchFulfillmentSetsOperation,
  searchGeoZonesOperation,
  searchServiceZonesOperation,
} from './fulfillmentHttpOperations.js';

export const fulfillmentHttpOperationByName: Readonly<
  Record<string, HttpOperation>
> = {
  'fulfillment set creation': createFulfillmentSetOperation,
  'fulfillment set deletion': deleteFulfillmentSetOperation,
  'fulfillment set search': searchFulfillmentSetsOperation,
  'geo zone addition': addGeoZonesOperation,
  'geo zone deletion': deleteGeoZoneOperation,
  'geo zone search': searchGeoZonesOperation,
  'service zone addition': addServiceZoneOperation,
  'service zone deletion': deleteServiceZoneOperation,
  'service zone search': searchServiceZonesOperation,
};
