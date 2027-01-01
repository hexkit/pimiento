import { type ServiceIdentifier } from 'inversify';

import { type StockLocation } from '../../domain/models/StockLocation.js';
import { type CreateManyStockLocationCommand } from '../models/CreateManyStockLocationCommand.js';
import { type DeleteManyStockLocationCommand } from '../models/DeleteManyStockLocationCommand.js';
import { type StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { type UpdateStockLocationCommand } from '../models/UpdateStockLocationCommand.js';

export const stockLocationPersistenceOutputPortIdentifier: ServiceIdentifier<StockLocationPersistenceOutputPort> =
  Symbol.for('fulfillment.StockLocationPersistenceOutputPort');

export interface StockLocationPersistenceOutputPort {
  createMany(command: CreateManyStockLocationCommand): Promise<void>;
  deleteMany(command: DeleteManyStockLocationCommand): Promise<void>;
  findMany(query: StockLocationFindQuery): Promise<StockLocation[]>;
  findOne(query: StockLocationFindQuery): Promise<StockLocation | null>;
  update(command: UpdateStockLocationCommand): Promise<void>;
}
