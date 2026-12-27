import { type ServiceIdentifier } from 'inversify';

import { type TaxSchedule } from '../../domain/models/TaxSchedule.js';
import { type TaxScheduleFindQuery } from '../models/TaxScheduleFindQuery.js';
export const taxSchedulePersistenceOutputPortIdentifier: ServiceIdentifier<TaxSchedulePersistenceOutputPort> =
  Symbol.for('tax.TaxSchedulePersistenceOutputPort');

export interface TaxSchedulePersistenceOutputPort {
  findMany(query: TaxScheduleFindQuery): Promise<TaxSchedule[]>;
  findOne(query: TaxScheduleFindQuery): Promise<TaxSchedule | null>;
}
