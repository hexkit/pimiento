import { type TaxRuleMatch } from '../../domain/models/TaxRuleMatch.js';
import { type TaxRuleValidity } from '../../domain/models/TaxRuleValidity.js';
import { type TaxTreatment } from '../../domain/models/TaxTreatment.js';

export interface TaxRuleToCreate {
  match: TaxRuleMatch;
  name: string;
  rank: number;
  taxId: string;
  treatment: TaxTreatment;
  validity: TaxRuleValidity;
}
