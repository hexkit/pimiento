import { type TaxToCreate } from './TaxToCreate.js';

export interface CreateTaxCommand extends TaxToCreate {
  id: string;
}
