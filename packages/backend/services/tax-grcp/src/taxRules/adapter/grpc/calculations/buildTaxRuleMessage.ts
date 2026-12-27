import { type TaxRule } from '@pimiento/backend-tax-application';
import { type TaxRule as TaxRuleMessage } from '@pimiento/backend-tax-grpc';

import { buildTaxConditionMessage } from '../../../../taxConditions/adapter/grpc/calculations/buildTaxConditionMessage.js';
import { buildTaxTreatmentMessage } from './buildTaxTreatmentMessage.js';

export function buildTaxRuleMessage(taxRule: TaxRule): TaxRuleMessage {
  return {
    createdAt: taxRule.createdAt,
    id: taxRule.id,
    match: {
      conditions: taxRule.match.conditions.map(buildTaxConditionMessage),
      taxClassIds: [...taxRule.match.taxClassIds],
      taxRequirementIds: [...taxRule.match.taxRequirementIds],
    },
    name: taxRule.name,
    rank: taxRule.rank,
    storeId: taxRule.storeId,
    taxId: taxRule.taxId,
    treatment: buildTaxTreatmentMessage(taxRule.treatment),
    updatedAt: taxRule.updatedAt,
    validity: {
      from: taxRule.validity.from ?? undefined,
      to: taxRule.validity.to ?? undefined,
    },
  };
}
