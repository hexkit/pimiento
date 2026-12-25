import { type ServiceIdentifier } from 'inversify';

import { type Product } from '../../domain/models/Product.js';
import { type CreateManyProductCommand } from '../models/CreateManyProductCommand.js';
import { type ProductFindQuery } from '../models/ProductFindQuery.js';
import { type UpdateProductCommand } from '../models/UpdateProductCommand.js';

export const productPersistenceOutputPortIdentifier: ServiceIdentifier<ProductPersistenceOutputPort> =
  Symbol.for('product.ProductPersistenceOutputPort');

export interface ProductPersistenceOutputPort {
  createMany(command: CreateManyProductCommand): Promise<void>;
  deleteMany(ids: readonly string[]): Promise<void>;
  findMany(query: ProductFindQuery): Promise<Product[]>;
  findOne(query: ProductFindQuery): Promise<Product | null>;
  update(command: UpdateProductCommand): Promise<void>;
}
