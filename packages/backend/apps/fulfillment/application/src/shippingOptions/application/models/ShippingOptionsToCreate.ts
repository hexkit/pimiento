import { type ShippingOptionToCreate } from './ShippingOptionToCreate.js';

export interface ShippingOptionsToCreate {
  shippingOptions: readonly ShippingOptionToCreate[];
  storeId: string;
}
