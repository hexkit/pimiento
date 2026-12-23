import { type ServiceIdentifier } from 'inversify';

import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { type CreateManyShippingProfileCommand } from '../models/CreateManyShippingProfileCommand.js';
import { type DeleteManyShippingProfileCommand } from '../models/DeleteManyShippingProfileCommand.js';
import { type ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { type UpdateShippingProfileCommand } from '../models/UpdateShippingProfileCommand.js';

export const shippingProfilePersistenceOutputPortIdentifier: ServiceIdentifier<ShippingProfilePersistenceOutputPort> =
  Symbol.for('fulfillment.ShippingProfilePersistenceOutputPort');

export interface ShippingProfilePersistenceOutputPort {
  createMany(command: CreateManyShippingProfileCommand): Promise<void>;
  deleteMany(command: DeleteManyShippingProfileCommand): Promise<void>;
  findMany(query: ShippingProfileFindQuery): Promise<ShippingProfile[]>;
  findOne(query: ShippingProfileFindQuery): Promise<ShippingProfile | null>;
  update(command: UpdateShippingProfileCommand): Promise<void>;
}
