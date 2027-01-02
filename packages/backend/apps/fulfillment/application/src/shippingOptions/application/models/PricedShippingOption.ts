import { type ShippingOption } from '../../domain/models/ShippingOption.js';

export type PricedShippingOption = Omit<
  ShippingOption,
  'createdAt' | 'stockLocationId' | 'updatedAt'
>;
