import { type IndexedProductPrice } from './IndexedProductPrice.js';

export interface IndexedProduct {
  createdAt: Date;
  description: string | null;
  handle: string;
  id: string;
  lowestPrices: IndexedProductPrice[];
  storeId: string;
  subtitle: string | null;
  thumbnail: string | null;
  title: string;
}
