import { normalizeTaxConditions } from '../../../taxConditions/domain/calculations/normalizeTaxConditions.js';
import { normalizeUuids } from '../../../uuid/domain/calculations/normalizeUuids.js';
import { type TaxRuleMatch } from '../models/TaxRuleMatch.js';

export function normalizeTaxRuleMatch(match: TaxRuleMatch): TaxRuleMatch {
  return {
    conditions: normalizeTaxConditions(match.conditions),
    taxClassIds: normalizeUuids(match.taxClassIds),
    taxRequirementIds: normalizeUuids(match.taxRequirementIds),
  };
}
