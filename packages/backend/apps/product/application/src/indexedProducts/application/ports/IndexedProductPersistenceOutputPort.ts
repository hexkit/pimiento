import { type ServiceIdentifier } from 'inversify';

import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';
import { type IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';
import { type IndexedProductsSnapshot } from '../models/IndexedProductsSnapshot.js';

export const indexedProductPersistenceOutputPortIdentifier: ServiceIdentifier<IndexedProductPersistenceOutputPort> =
  Symbol.for('product.IndexedProductPersistenceOutputPort');

export interface IndexedProductPersistenceOutputPort {
  /**
   * Stores the indexed products of the snapshot and removes its other products.
   * A product written with a newer version is left unchanged.
   */
  applySnapshot(snapshot: IndexedProductsSnapshot): Promise<void>;
  deleteOlderThan(version: number): Promise<void>;
  findMany(query: IndexedProductFindQuery): Promise<IndexedProduct[]>;
  findOne(query: IndexedProductFindQuery): Promise<IndexedProduct | null>;
}
