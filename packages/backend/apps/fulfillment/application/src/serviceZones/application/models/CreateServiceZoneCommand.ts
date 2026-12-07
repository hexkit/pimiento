import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type CreateGeoZoneCommand } from './CreateGeoZoneCommand.js';

export interface CreateServiceZoneCommand extends ServiceZone {
  geoZones: CreateGeoZoneCommand[];
}
