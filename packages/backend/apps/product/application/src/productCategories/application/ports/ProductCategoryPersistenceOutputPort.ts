import { type ServiceIdentifier } from 'inversify';

import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { type CreateManyProductCategoryCommand } from '../models/CreateManyProductCategoryCommand.js';
import { type DeleteManyProductCategoryCommand } from '../models/DeleteManyProductCategoryCommand.js';
import { type ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { type UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';

export const productCategoryPersistenceOutputPortIdentifier: ServiceIdentifier<ProductCategoryPersistenceOutputPort> =
  Symbol.for('product.ProductCategoryPersistenceOutputPort');

export interface ProductCategoryPersistenceOutputPort {
  createMany(command: CreateManyProductCategoryCommand): Promise<void>;
  deleteMany(command: DeleteManyProductCategoryCommand): Promise<void>;
  findMany(query: ProductCategoryFindQuery): Promise<ProductCategory[]>;
  findOne(query: ProductCategoryFindQuery): Promise<ProductCategory | null>;
  update(command: UpdateProductCategoryCommand): Promise<void>;
}
