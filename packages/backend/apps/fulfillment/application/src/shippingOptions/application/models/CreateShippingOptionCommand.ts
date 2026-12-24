import { type ShippingOptionToCreate } from './ShippingOptionToCreate.js';

export interface CreateShippingOptionCommand extends ShippingOptionToCreate {
  id: string;
}
