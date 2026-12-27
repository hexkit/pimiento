import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';

export interface TaxRuleMatch {
  conditions: readonly TaxCondition[];
  taxClassIds: readonly string[];
  taxRequirementIds: readonly string[];
}
