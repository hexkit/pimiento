import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isValidTaxZoneAreas } from '../../domain/calculations/isValidTaxZoneAreas.js';
import { type TaxZoneToCreate } from '../models/TaxZoneToCreate.js';

export function isValidTaxZoneToCreate(taxZone: TaxZoneToCreate): boolean {
  return isValidName(taxZone.name) && isValidTaxZoneAreas(taxZone.areas);
}
