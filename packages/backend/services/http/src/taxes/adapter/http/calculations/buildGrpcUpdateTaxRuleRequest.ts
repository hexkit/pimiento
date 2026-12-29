import { type TaxRuleUpdate } from '@pimiento/backend-http';
import {
  type TaxRule,
  type UpdateTaxRuleRequest,
} from '@pimiento/backend-tax-grpc';

import { buildGrpcTaxRuleMatch } from './buildGrpcTaxRuleMatch.js';
import { buildGrpcTaxRuleValidity } from './buildGrpcTaxRuleValidity.js';
import { buildGrpcTaxTreatment } from './buildGrpcTaxTreatment.js';

export function buildGrpcUpdateTaxRuleRequest(
  taxRule: Pick<TaxRule, 'id' | 'storeId' | 'taxId'>,
  taxRuleUpdate: TaxRuleUpdate,
): UpdateTaxRuleRequest {
  return {
    id: taxRule.id,
    match:
      taxRuleUpdate.match === undefined
        ? undefined
        : buildGrpcTaxRuleMatch(taxRuleUpdate.match),
    name: taxRuleUpdate.name,
    rank: taxRuleUpdate.rank,
    storeId: taxRule.storeId,
    taxId: taxRule.taxId,
    treatment:
      taxRuleUpdate.treatment === undefined
        ? undefined
        : buildGrpcTaxTreatment(taxRuleUpdate.treatment),
    validity:
      taxRuleUpdate.validity === undefined
        ? undefined
        : buildGrpcTaxRuleValidity(taxRuleUpdate.validity),
  };
}
