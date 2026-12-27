import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';

export interface AppliedTaxRule {
  tax: Tax;
  taxRule: TaxRule;
}
