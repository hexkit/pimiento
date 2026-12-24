import { type ServiceIdentifier } from 'inversify';

import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { type PricedShippingOption } from '../models/PricedShippingOption.js';
import { type ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { type UpdateShippingOptionCommand } from '../models/UpdateShippingOptionCommand.js';

export const shippingOptionPersistenceOutputPortIdentifier: ServiceIdentifier<ShippingOptionPersistenceOutputPort> =
  Symbol.for('fulfillment.ShippingOptionPersistenceOutputPort');

export interface ShippingOptionPersistenceOutputPort {
  createMany(shippingOptions: readonly PricedShippingOption[]): Promise<void>;
  deleteMany(ids: readonly string[]): Promise<void>;
  findMany(query: ShippingOptionFindQuery): Promise<ShippingOption[]>;
  findOne(query: ShippingOptionFindQuery): Promise<ShippingOption | null>;
  update(command: UpdateShippingOptionCommand): Promise<void>;
}
