import { type ServiceIdentifier } from 'inversify';

import { type ProductTag } from '../../domain/models/ProductTag.js';
import { type CreateManyProductTagCommand } from '../models/CreateManyProductTagCommand.js';
import { type DeleteManyProductTagCommand } from '../models/DeleteManyProductTagCommand.js';
import { type ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { type UpdateProductTagCommand } from '../models/UpdateProductTagCommand.js';

export const productTagPersistenceOutputPortIdentifier: ServiceIdentifier<ProductTagPersistenceOutputPort> =
  Symbol.for('product.ProductTagPersistenceOutputPort');

export interface ProductTagPersistenceOutputPort {
  createMany(command: CreateManyProductTagCommand): Promise<void>;
  deleteMany(command: DeleteManyProductTagCommand): Promise<void>;
  findMany(query: ProductTagFindQuery): Promise<ProductTag[]>;
  findOne(query: ProductTagFindQuery): Promise<ProductTag | null>;
  update(command: UpdateProductTagCommand): Promise<void>;
}
