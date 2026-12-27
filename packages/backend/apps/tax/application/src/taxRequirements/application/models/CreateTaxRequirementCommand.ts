import { type TaxRequirementToCreate } from './TaxRequirementToCreate.js';

export interface CreateTaxRequirementCommand extends TaxRequirementToCreate {
  id: string;
}
