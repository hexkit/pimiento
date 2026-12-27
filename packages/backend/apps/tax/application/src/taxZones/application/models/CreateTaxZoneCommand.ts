import { type TaxZoneToCreate } from './TaxZoneToCreate.js';

export interface CreateTaxZoneCommand extends TaxZoneToCreate {
  id: string;
}
