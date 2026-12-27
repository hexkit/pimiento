import { type TaxClassToCreate } from './TaxClassToCreate.js';

export interface CreateTaxClassCommand extends TaxClassToCreate {
  id: string;
}
