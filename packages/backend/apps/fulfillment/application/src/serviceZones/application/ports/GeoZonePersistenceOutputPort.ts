import { type ServiceIdentifier } from 'inversify';

import { type GeoZone } from '../../domain/models/GeoZone.js';
import { type AddGeoZonesCommand } from '../models/AddGeoZonesCommand.js';
import { type DeleteGeoZoneCommand } from '../models/DeleteGeoZoneCommand.js';
import { type GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { type GeoZoneSearchCriteria } from '../models/GeoZoneSearchCriteria.js';

export const geoZonePersistenceOutputPortIdentifier: ServiceIdentifier<GeoZonePersistenceOutputPort> =
  Symbol.for('fulfillment.GeoZonePersistenceOutputPort');

export interface GeoZonePersistenceOutputPort {
  createMany(command: AddGeoZonesCommand): Promise<void>;
  delete(command: DeleteGeoZoneCommand): Promise<void>;
  findMany(query: GeoZoneFindQuery): Promise<GeoZone[]>;
  search(criteria: GeoZoneSearchCriteria): Promise<GeoZone[]>;
}
