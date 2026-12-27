import { type ServiceIdentifier } from 'inversify';

import { type TaxClass } from '../../domain/models/TaxClass.js';
import { type CreateManyTaxClassCommand } from '../models/CreateManyTaxClassCommand.js';
import { type DeleteManyTaxClassCommand } from '../models/DeleteManyTaxClassCommand.js';
import { type TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { type UpdateTaxClassCommand } from '../models/UpdateTaxClassCommand.js';

export const taxClassPersistenceOutputPortIdentifier: ServiceIdentifier<TaxClassPersistenceOutputPort> =
  Symbol.for('tax.TaxClassPersistenceOutputPort');

export interface TaxClassPersistenceOutputPort {
  createMany(command: CreateManyTaxClassCommand): Promise<void>;
  deleteMany(command: DeleteManyTaxClassCommand): Promise<void>;
  findMany(query: TaxClassFindQuery): Promise<TaxClass[]>;
  findOne(query: TaxClassFindQuery): Promise<TaxClass | null>;
  update(command: UpdateTaxClassCommand): Promise<void>;
}
