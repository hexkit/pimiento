import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';

export function addTaxConditions(
  rules: readonly SeedTaxRule[],
  conditions: readonly SeedTaxCondition[],
): SeedTaxRule[] {
  return rules.map((rule: SeedTaxRule): SeedTaxRule => ({
    ...rule,
    conditions: [...conditions, ...rule.conditions],
  }));
}
