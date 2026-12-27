import { TaxRequirementScope } from '@pimiento/backend-tax-application';
import { TaxRequirementScope as TaxRequirementScopeMessage } from '@pimiento/backend-tax-grpc';

export const TAX_REQUIREMENT_SCOPE_MESSAGES: Readonly<
  Record<TaxRequirementScope, TaxRequirementScopeMessage>
> = {
  [TaxRequirementScope.line]:
    TaxRequirementScopeMessage.TAX_REQUIREMENT_SCOPE_LINE,
  [TaxRequirementScope.order]:
    TaxRequirementScopeMessage.TAX_REQUIREMENT_SCOPE_ORDER,
};
