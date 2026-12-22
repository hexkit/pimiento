import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addGeoZonesOperation,
  addServiceZoneOperation,
  createFulfillmentSetOperation,
  deleteFulfillmentSetOperation,
  deleteGeoZoneOperation,
  deleteServiceZoneOperation,
} from './fulfillmentHttpOperations.js';

export const fulfillmentHttpOperationByName: Readonly<
  Record<string, HttpOperation>
> = {
  'fulfillment set creation': createFulfillmentSetOperation,
  'fulfillment set deletion': deleteFulfillmentSetOperation,
  'geo zone addition': addGeoZonesOperation,
  'geo zone deletion': deleteGeoZoneOperation,
  'service zone addition': addServiceZoneOperation,
  'service zone deletion': deleteServiceZoneOperation,
};
