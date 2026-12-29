import { type TaxRequirementScope as HttpTaxRequirementScope } from '@pimiento/backend-http';
import { TaxRequirementScope } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_REQUIREMENT_SCOPE_BY_HTTP_TAX_REQUIREMENT_SCOPE: Readonly<
  Record<HttpTaxRequirementScope, TaxRequirementScope>
> = {
  line: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_LINE,
  order: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
};
