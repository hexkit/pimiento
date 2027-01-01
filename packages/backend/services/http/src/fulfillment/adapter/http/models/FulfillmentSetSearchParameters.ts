import { type FulfillmentNameSearchParameters } from './FulfillmentNameSearchParameters.js';

export interface FulfillmentSetSearchParameters extends FulfillmentNameSearchParameters {
  stockLocationIds?: string | string[];
}
