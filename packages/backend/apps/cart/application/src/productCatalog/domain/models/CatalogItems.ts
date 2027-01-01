import { type CatalogProduct } from './CatalogProduct.js';
import { type CatalogProductVariant } from './CatalogProductVariant.js';

/** Product variants and their products, by identifier. */
export interface CatalogItems {
  readonly productById: ReadonlyMap<string, CatalogProduct>;
  readonly productVariantById: ReadonlyMap<string, CatalogProductVariant>;
}
