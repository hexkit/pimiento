import { type TaxZoneToCreate } from '@pimiento/backend-tax-application';
import { type CreateTaxZone } from '@pimiento/backend-tax-grpc';

import { readTaxZoneArea } from './readTaxZoneArea.js';

export function readTaxZoneToCreate(message: CreateTaxZone): TaxZoneToCreate {
  return { areas: message.areas.map(readTaxZoneArea), name: message.name };
}
