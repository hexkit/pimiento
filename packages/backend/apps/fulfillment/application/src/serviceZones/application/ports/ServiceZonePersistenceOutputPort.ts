import { type ServiceIdentifier } from 'inversify';

import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { type ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { type ServiceZoneSearchCriteria } from '../models/ServiceZoneSearchCriteria.js';

export const serviceZonePersistenceOutputPortIdentifier: ServiceIdentifier<ServiceZonePersistenceOutputPort> =
  Symbol.for('fulfillment.ServiceZonePersistenceOutputPort');

export interface ServiceZonePersistenceOutputPort {
  createMany(command: CreateManyServiceZoneCommand): Promise<void>;
  deleteMany(command: DeleteManyServiceZoneCommand): Promise<void>;
  findMany(query: ServiceZoneFindQuery): Promise<ServiceZone[]>;
  search(criteria: ServiceZoneSearchCriteria): Promise<ServiceZone[]>;
}
