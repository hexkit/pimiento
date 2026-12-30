import { type ServiceIdentifier } from 'inversify';

import { type Price } from '../models/Price.js';

export const priceDirectoryOutputPortIdentifier: ServiceIdentifier<PriceDirectoryOutputPort> =
  Symbol.for('product.PriceDirectoryOutputPort');

export interface PriceDirectoryOutputPort {
  findByPriceSets(priceSetIds: readonly string[]): Promise<Price[]>;
}
