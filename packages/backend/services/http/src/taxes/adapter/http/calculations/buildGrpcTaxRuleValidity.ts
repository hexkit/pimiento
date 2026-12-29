import { type TaxRuleValidityCreation } from '@pimiento/backend-http';
import { type TaxRuleValidity } from '@pimiento/backend-tax-grpc';

export function buildGrpcTaxRuleValidity(
  validity: TaxRuleValidityCreation,
): TaxRuleValidity {
  return { from: validity.from ?? undefined, to: validity.to ?? undefined };
}
