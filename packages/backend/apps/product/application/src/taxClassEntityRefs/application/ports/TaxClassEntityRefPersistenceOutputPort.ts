import { type ServiceIdentifier } from 'inversify';

import { type TaxClassEntityRefFindQuery } from '../models/TaxClassEntityRefFindQuery.js';

export const taxClassEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<TaxClassEntityRefPersistenceOutputPort> =
  Symbol.for('product.TaxClassEntityRefPersistenceOutputPort');

export interface TaxClassEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  findMany(query: TaxClassEntityRefFindQuery): Promise<string[]>;
  findOne(query: TaxClassEntityRefFindQuery): Promise<string | null>;
  remove(ids: readonly string[]): Promise<void>;
}
