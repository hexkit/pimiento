import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';

export interface ShippingOptionToCreate {
  name: string;
  priceSet: PriceSetToCreate;
  serviceZoneId: string;
  shippingProfileId: string;
}
