import { type ServiceIdentifier } from 'inversify';

import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { type PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';

export const priceRegionCountryPersistenceOutputPortIdentifier: ServiceIdentifier<PriceRegionCountryPersistenceOutputPort> =
  Symbol.for('price.PriceRegionCountryPersistenceOutputPort');

export interface PriceRegionCountryPersistenceOutputPort {
  findMany(query: PriceRegionCountryFindQuery): Promise<PriceRegionCountry[]>;
  findOne(
    query: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry | null>;
}
