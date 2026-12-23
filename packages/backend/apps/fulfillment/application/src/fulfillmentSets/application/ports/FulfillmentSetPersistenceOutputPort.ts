import { type ServiceIdentifier } from 'inversify';

import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { type CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import { type DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { type FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';

export const fulfillmentSetPersistenceOutputPortIdentifier: ServiceIdentifier<FulfillmentSetPersistenceOutputPort> =
  Symbol.for('fulfillment.FulfillmentSetPersistenceOutputPort');

export interface FulfillmentSetPersistenceOutputPort {
  createMany(command: CreateManyFulfillmentSetCommand): Promise<void>;
  deleteMany(command: DeleteManyFulfillmentSetCommand): Promise<void>;
  findMany(query: FulfillmentSetFindQuery): Promise<FulfillmentSet[]>;
  findOne(query: FulfillmentSetFindQuery): Promise<FulfillmentSet | null>;
}
