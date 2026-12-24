import { type ServiceIdentifier } from 'inversify';

import { type PriceSetToCreate } from '../models/PriceSetToCreate.js';
import { type PriceSetToUpdate } from '../models/PriceSetToUpdate.js';

export const priceSetOutputPortIdentifier: ServiceIdentifier<PriceSetOutputPort> =
  Symbol.for('fulfillment.PriceSetOutputPort');

export interface PriceSetOutputPort {
  createMany(priceSets: readonly PriceSetToCreate[]): Promise<string[]>;
  deleteMany(ids: readonly string[]): Promise<void>;
  update(priceSet: PriceSetToUpdate): Promise<void>;
}
