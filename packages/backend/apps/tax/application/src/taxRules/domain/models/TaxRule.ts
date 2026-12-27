import { type TaxRuleMatch } from './TaxRuleMatch.js';
import { type TaxRuleValidity } from './TaxRuleValidity.js';
import { type TaxTreatment } from './TaxTreatment.js';

export interface TaxRule {
  createdAt: Date;
  id: string;
  match: TaxRuleMatch;
  name: string;
  rank: number;
  storeId: string;
  taxId: string;
  treatment: TaxTreatment;
  updatedAt: Date;
  validity: TaxRuleValidity;
}
