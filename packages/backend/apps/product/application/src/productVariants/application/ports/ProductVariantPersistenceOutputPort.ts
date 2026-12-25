import { type ServiceIdentifier } from 'inversify';

import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { type PricedProductVariant } from '../models/PricedProductVariant.js';
import { type ProductVariantChanges } from '../models/ProductVariantChanges.js';
import { type ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';

export const productVariantPersistenceOutputPortIdentifier: ServiceIdentifier<ProductVariantPersistenceOutputPort> =
  Symbol.for('product.ProductVariantPersistenceOutputPort');

export interface ProductVariantPersistenceOutputPort {
  createMany(productVariants: readonly PricedProductVariant[]): Promise<void>;
  deleteMany(ids: readonly string[]): Promise<void>;
  findMany(query: ProductVariantFindQuery): Promise<ProductVariant[]>;
  findOne(query: ProductVariantFindQuery): Promise<ProductVariant | null>;
  update(changes: ProductVariantChanges): Promise<void>;
}
