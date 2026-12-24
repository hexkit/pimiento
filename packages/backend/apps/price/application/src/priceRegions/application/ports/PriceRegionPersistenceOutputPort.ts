import { type ServiceIdentifier } from 'inversify';

import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { type CreateManyPriceRegionCommand } from '../models/CreateManyPriceRegionCommand.js';
import { type DeleteManyPriceRegionCommand } from '../models/DeleteManyPriceRegionCommand.js';
import { type PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { type UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';

export const priceRegionPersistenceOutputPortIdentifier: ServiceIdentifier<PriceRegionPersistenceOutputPort> =
  Symbol.for('price.PriceRegionPersistenceOutputPort');

export interface PriceRegionPersistenceOutputPort {
  createMany(command: CreateManyPriceRegionCommand): Promise<void>;
  deleteMany(command: DeleteManyPriceRegionCommand): Promise<void>;
  findMany(query: PriceRegionFindQuery): Promise<PriceRegion[]>;
  findOne(query: PriceRegionFindQuery): Promise<PriceRegion | null>;
  update(command: UpdatePriceRegionCommand): Promise<void>;
}
