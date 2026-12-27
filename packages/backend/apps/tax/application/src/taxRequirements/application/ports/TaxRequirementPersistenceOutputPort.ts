import { type ServiceIdentifier } from 'inversify';

import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { type CreateManyTaxRequirementCommand } from '../models/CreateManyTaxRequirementCommand.js';
import { type DeleteManyTaxRequirementCommand } from '../models/DeleteManyTaxRequirementCommand.js';
import { type TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { type UpdateTaxRequirementCommand } from '../models/UpdateTaxRequirementCommand.js';

export const taxRequirementPersistenceOutputPortIdentifier: ServiceIdentifier<TaxRequirementPersistenceOutputPort> =
  Symbol.for('tax.TaxRequirementPersistenceOutputPort');

export interface TaxRequirementPersistenceOutputPort {
  createMany(command: CreateManyTaxRequirementCommand): Promise<void>;
  deleteMany(command: DeleteManyTaxRequirementCommand): Promise<void>;
  findMany(query: TaxRequirementFindQuery): Promise<TaxRequirement[]>;
  findOne(query: TaxRequirementFindQuery): Promise<TaxRequirement | null>;
  update(command: UpdateTaxRequirementCommand): Promise<void>;
}
