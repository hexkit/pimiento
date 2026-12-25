import { type ServiceIdentifier } from 'inversify';

import { type ProductType } from '../../domain/models/ProductType.js';
import { type CreateManyProductTypeCommand } from '../models/CreateManyProductTypeCommand.js';
import { type DeleteManyProductTypeCommand } from '../models/DeleteManyProductTypeCommand.js';
import { type ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { type UpdateProductTypeCommand } from '../models/UpdateProductTypeCommand.js';

export const productTypePersistenceOutputPortIdentifier: ServiceIdentifier<ProductTypePersistenceOutputPort> =
  Symbol.for('product.ProductTypePersistenceOutputPort');

export interface ProductTypePersistenceOutputPort {
  createMany(command: CreateManyProductTypeCommand): Promise<void>;
  deleteMany(command: DeleteManyProductTypeCommand): Promise<void>;
  findMany(query: ProductTypeFindQuery): Promise<ProductType[]>;
  findOne(query: ProductTypeFindQuery): Promise<ProductType | null>;
  update(command: UpdateProductTypeCommand): Promise<void>;
}
