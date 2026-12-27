import { type TaxRuleToCreate } from './TaxRuleToCreate.js';

export interface CreateTaxRuleCommand extends TaxRuleToCreate {
  id: string;
}
