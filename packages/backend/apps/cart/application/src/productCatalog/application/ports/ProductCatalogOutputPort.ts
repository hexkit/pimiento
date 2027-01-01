import { type ServiceIdentifier } from 'inversify';

import { type CatalogProduct } from '../../domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../domain/models/CatalogProductVariant.js';

export const productCatalogOutputPortIdentifier: ServiceIdentifier<ProductCatalogOutputPort> =
  Symbol.for('cart.ProductCatalogOutputPort');

export interface ProductCatalogOutputPort {
  findProducts(
    ids: readonly string[],
    deadline: Date,
  ): Promise<CatalogProduct[]>;
  /** The product variants with one of the identifiers in one of the stores. */
  findProductVariants(
    ids: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<CatalogProductVariant[]>;
}
