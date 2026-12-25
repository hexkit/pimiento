import { type ServiceIdentifier } from 'inversify';

import { type ShippingProfileEntityRefFindQuery } from '../models/ShippingProfileEntityRefFindQuery.js';

export const shippingProfileEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<ShippingProfileEntityRefPersistenceOutputPort> =
  Symbol.for('product.ShippingProfileEntityRefPersistenceOutputPort');

export interface ShippingProfileEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  findMany(query: ShippingProfileEntityRefFindQuery): Promise<string[]>;
  findOne(query: ShippingProfileEntityRefFindQuery): Promise<string | null>;
  remove(ids: readonly string[]): Promise<void>;
}
