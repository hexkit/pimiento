import { type TaxRuleToCreate } from '@pimiento/backend-tax-application';
import { type CreateTaxRule } from '@pimiento/backend-tax-grpc';

import { readTaxRuleMatch } from './readTaxRuleMatch.js';
import { readTaxRuleValidity } from './readTaxRuleValidity.js';
import { readTaxTreatment } from './readTaxTreatment.js';

export function readTaxRuleToCreate(message: CreateTaxRule): TaxRuleToCreate {
  return {
    match: readTaxRuleMatch(message.match),
    name: message.name,
    rank: message.rank,
    taxId: message.taxId,
    treatment: readTaxTreatment(message.treatment),
    validity: readTaxRuleValidity(message.validity),
  };
}
