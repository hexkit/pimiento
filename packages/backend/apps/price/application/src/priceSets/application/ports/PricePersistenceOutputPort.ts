import { type ServiceIdentifier } from 'inversify';

import { type Price } from '../../domain/models/Price.js';
import { type PriceFindQuery } from '../models/PriceFindQuery.js';

export const pricePersistenceOutputPortIdentifier: ServiceIdentifier<PricePersistenceOutputPort> =
  Symbol.for('price.PricePersistenceOutputPort');

export interface PricePersistenceOutputPort {
  findMany(query: PriceFindQuery): Promise<Price[]>;
  findOne(query: PriceFindQuery): Promise<Price | null>;
}
