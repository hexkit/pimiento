import { type ServiceIdentifier } from 'inversify';

import { type TaxRule } from '../../domain/models/TaxRule.js';
import { type CreateManyTaxRuleCommand } from '../models/CreateManyTaxRuleCommand.js';
import { type DeleteManyTaxRuleCommand } from '../models/DeleteManyTaxRuleCommand.js';
import { type TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { type UpdateTaxRuleCommand } from '../models/UpdateTaxRuleCommand.js';

export const taxRulePersistenceOutputPortIdentifier: ServiceIdentifier<TaxRulePersistenceOutputPort> =
  Symbol.for('tax.TaxRulePersistenceOutputPort');

export interface TaxRulePersistenceOutputPort {
  createMany(command: CreateManyTaxRuleCommand): Promise<void>;
  deleteMany(command: DeleteManyTaxRuleCommand): Promise<void>;
  findMany(query: TaxRuleFindQuery): Promise<TaxRule[]>;
  findOne(query: TaxRuleFindQuery): Promise<TaxRule | null>;
  update(command: UpdateTaxRuleCommand): Promise<void>;
}
