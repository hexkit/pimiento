import { type ServiceIdentifier } from 'inversify';

import { type TaxZone } from '../../domain/models/TaxZone.js';
import { type CreateManyTaxZoneCommand } from '../models/CreateManyTaxZoneCommand.js';
import { type DeleteManyTaxZoneCommand } from '../models/DeleteManyTaxZoneCommand.js';
import { type TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { type UpdateTaxZoneCommand } from '../models/UpdateTaxZoneCommand.js';

export const taxZonePersistenceOutputPortIdentifier: ServiceIdentifier<TaxZonePersistenceOutputPort> =
  Symbol.for('tax.TaxZonePersistenceOutputPort');

export interface TaxZonePersistenceOutputPort {
  createMany(command: CreateManyTaxZoneCommand): Promise<void>;
  deleteMany(command: DeleteManyTaxZoneCommand): Promise<void>;
  findMany(query: TaxZoneFindQuery): Promise<TaxZone[]>;
  findOne(query: TaxZoneFindQuery): Promise<TaxZone | null>;
  update(command: UpdateTaxZoneCommand): Promise<void>;
}
