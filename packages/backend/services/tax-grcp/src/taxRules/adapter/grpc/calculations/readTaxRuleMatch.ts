import { type TaxRuleMatch } from '@pimiento/backend-tax-application';
import { type TaxRuleMatch as TaxRuleMatchMessage } from '@pimiento/backend-tax-grpc';

import { readTaxCondition } from '../../../../taxConditions/adapter/grpc/calculations/readTaxCondition.js';

export function readTaxRuleMatch(
  message: TaxRuleMatchMessage | undefined,
): TaxRuleMatch {
  return {
    conditions: message?.conditions.map(readTaxCondition) ?? [],
    taxClassIds: message?.taxClassIds ?? [],
    taxRequirementIds: message?.taxRequirementIds ?? [],
  };
}
