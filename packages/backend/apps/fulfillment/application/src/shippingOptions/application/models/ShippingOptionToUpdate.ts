import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';

export interface ShippingOptionToUpdate {
  id: string;
  name?: string | undefined;
  priceSet?: PriceSetToCreate | undefined;
  serviceZoneId?: string | undefined;
  shippingProfileId: string;
  storeId: string;
}
