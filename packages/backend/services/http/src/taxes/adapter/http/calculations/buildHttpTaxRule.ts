import { type TaxRule as HttpTaxRule } from '@pimiento/backend-http';
import { type TaxRule } from '@pimiento/backend-tax-grpc';

import { buildHttpTaxCondition } from './buildHttpTaxCondition.js';
import { buildHttpTaxTreatment } from './buildHttpTaxTreatment.js';
import { requireAnsweredField } from './requireAnsweredField.js';

export function buildHttpTaxRule(
  answeredTaxRule: TaxRule | undefined,
): HttpTaxRule {
  const taxRule: TaxRule = requireAnsweredField(answeredTaxRule, 'a tax rule');

  return {
    id: taxRule.id,
    match: {
      conditions: (taxRule.match?.conditions ?? []).map(buildHttpTaxCondition),
      taxClassIds: taxRule.match?.taxClassIds ?? [],
      taxRequirementIds: taxRule.match?.taxRequirementIds ?? [],
    },
    name: taxRule.name,
    rank: taxRule.rank,
    storeId: taxRule.storeId,
    taxId: taxRule.taxId,
    treatment: buildHttpTaxTreatment(taxRule.treatment),
    validity: {
      from: taxRule.validity?.from ?? null,
      to: taxRule.validity?.to ?? null,
    },
  };
}
