import { type TaxRuleCreation } from '@pimiento/backend-http';
import { type CreateTaxRule } from '@pimiento/backend-tax-grpc';

import { buildGrpcTaxRuleMatch } from './buildGrpcTaxRuleMatch.js';
import { buildGrpcTaxRuleValidity } from './buildGrpcTaxRuleValidity.js';
import { buildGrpcTaxTreatment } from './buildGrpcTaxTreatment.js';

export function buildGrpcCreateTaxRule(
  taxId: string,
  taxRuleCreation: TaxRuleCreation,
): CreateTaxRule {
  return {
    match: buildGrpcTaxRuleMatch(taxRuleCreation.match ?? {}),
    name: taxRuleCreation.name,
    rank: taxRuleCreation.rank,
    taxId,
    treatment: buildGrpcTaxTreatment(taxRuleCreation.treatment),
    validity: buildGrpcTaxRuleValidity(taxRuleCreation.validity ?? {}),
  };
}
