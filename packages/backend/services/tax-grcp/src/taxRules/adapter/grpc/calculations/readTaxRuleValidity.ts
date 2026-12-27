import { type TaxRuleValidity } from '@pimiento/backend-tax-application';
import { type TaxRuleValidity as TaxRuleValidityMessage } from '@pimiento/backend-tax-grpc';

export function readTaxRuleValidity(
  message: TaxRuleValidityMessage | undefined,
): TaxRuleValidity {
  return { from: message?.from ?? null, to: message?.to ?? null };
}
