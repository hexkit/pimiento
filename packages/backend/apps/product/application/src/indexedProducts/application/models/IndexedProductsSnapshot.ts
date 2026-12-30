import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';

export interface IndexedProductsSnapshot {
  readonly indexedProducts: readonly IndexedProduct[];
  readonly productIds: readonly string[];
  readonly version: number;
}
