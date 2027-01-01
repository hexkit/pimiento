import { type StoreSection } from '../models/StoreSection.ts';

export const storeSections: readonly StoreSection[] = [
  { label: 'Overview', segment: undefined },
  { label: 'Products', segment: 'products' },
  { label: 'Fulfillment sets', segment: 'fulfillment-sets' },
  { label: 'Stock locations', segment: 'stock-locations' },
  { label: 'Shipping profiles', segment: 'shipping-profiles' },
  { label: 'Price regions', segment: 'price-regions' },
  { label: 'Taxes', segment: 'taxes' },
];
