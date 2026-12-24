import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addGeoZonesOperation,
  addServiceZoneOperation,
  createFulfillmentSetOperation,
  createShippingOptionOperation,
  createShippingProfileOperation,
  deleteFulfillmentSetOperation,
  deleteGeoZoneOperation,
  deleteServiceZoneOperation,
  deleteShippingOptionOperation,
  deleteShippingProfileOperation,
  searchFulfillmentSetsOperation,
  searchGeoZonesOperation,
  searchServiceZonesOperation,
  searchShippingOptionsOperation,
  searchShippingProfilesOperation,
  updateShippingOptionOperation,
  updateShippingProfileOperation,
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
  'shipping option creation': createShippingOptionOperation,
  'shipping option deletion': deleteShippingOptionOperation,
  'shipping option search': searchShippingOptionsOperation,
  'shipping option update': updateShippingOptionOperation,
  'shipping profile creation': createShippingProfileOperation,
  'shipping profile deletion': deleteShippingProfileOperation,
  'shipping profile renaming': updateShippingProfileOperation,
  'shipping profile search': searchShippingProfilesOperation,
};
