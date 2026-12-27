import { type ServiceIdentifier } from 'inversify';

import { type Tax } from '../../domain/models/Tax.js';
import { type CreateManyTaxCommand } from '../models/CreateManyTaxCommand.js';
import { type DeleteManyTaxCommand } from '../models/DeleteManyTaxCommand.js';
import { type TaxFindQuery } from '../models/TaxFindQuery.js';
import { type UpdateTaxCommand } from '../models/UpdateTaxCommand.js';

export const taxPersistenceOutputPortIdentifier: ServiceIdentifier<TaxPersistenceOutputPort> =
  Symbol.for('tax.TaxPersistenceOutputPort');

export interface TaxPersistenceOutputPort {
  createMany(command: CreateManyTaxCommand): Promise<void>;
  deleteMany(command: DeleteManyTaxCommand): Promise<void>;
  findMany(query: TaxFindQuery): Promise<Tax[]>;
  findOne(query: TaxFindQuery): Promise<Tax | null>;
  update(command: UpdateTaxCommand): Promise<void>;
}
