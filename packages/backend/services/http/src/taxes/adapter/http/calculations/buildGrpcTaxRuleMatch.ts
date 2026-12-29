import { type TaxRuleMatchCreation } from '@pimiento/backend-http';
import { type TaxRuleMatch } from '@pimiento/backend-tax-grpc';

import { buildGrpcTaxCondition } from './buildGrpcTaxCondition.js';

export function buildGrpcTaxRuleMatch({
  conditions = [],
  taxClassIds = [],
  taxRequirementIds = [],
}: TaxRuleMatchCreation): TaxRuleMatch {
  return {
    conditions: conditions.map(buildGrpcTaxCondition),
    taxClassIds,
    taxRequirementIds,
  };
}
