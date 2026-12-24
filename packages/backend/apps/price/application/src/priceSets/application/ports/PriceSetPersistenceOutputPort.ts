import { type ServiceIdentifier } from 'inversify';

import { type PriceSet } from '../../domain/models/PriceSet.js';
import { type CreateManyPriceSetCommand } from '../models/CreateManyPriceSetCommand.js';
import { type DeleteManyPriceSetCommand } from '../models/DeleteManyPriceSetCommand.js';
import { type PriceSetFindQuery } from '../models/PriceSetFindQuery.js';
import { type UpdatePriceSetCommand } from '../models/UpdatePriceSetCommand.js';

export const priceSetPersistenceOutputPortIdentifier: ServiceIdentifier<PriceSetPersistenceOutputPort> =
  Symbol.for('price.PriceSetPersistenceOutputPort');

export interface PriceSetPersistenceOutputPort {
  createMany(command: CreateManyPriceSetCommand): Promise<void>;
  deleteMany(command: DeleteManyPriceSetCommand): Promise<void>;
  findMany(query: PriceSetFindQuery): Promise<PriceSet[]>;
  findOne(query: PriceSetFindQuery): Promise<PriceSet | null>;
  update(command: UpdatePriceSetCommand): Promise<void>;
}
