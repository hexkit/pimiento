import { type ServiceIdentifier } from 'inversify';

import { type ProductOption } from '../../domain/models/ProductOption.js';
import { type CreateManyProductOptionCommand } from '../models/CreateManyProductOptionCommand.js';
import { type DeleteManyProductOptionCommand } from '../models/DeleteManyProductOptionCommand.js';
import { type ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { type UpdateProductOptionCommand } from '../models/UpdateProductOptionCommand.js';

export const productOptionPersistenceOutputPortIdentifier: ServiceIdentifier<ProductOptionPersistenceOutputPort> =
  Symbol.for('product.ProductOptionPersistenceOutputPort');

export interface ProductOptionPersistenceOutputPort {
  createMany(command: CreateManyProductOptionCommand): Promise<void>;
  deleteMany(command: DeleteManyProductOptionCommand): Promise<void>;
  findMany(query: ProductOptionFindQuery): Promise<ProductOption[]>;
  findOne(query: ProductOptionFindQuery): Promise<ProductOption | null>;
  update(command: UpdateProductOptionCommand): Promise<void>;
}
