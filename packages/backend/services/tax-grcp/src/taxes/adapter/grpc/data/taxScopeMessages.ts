import { TaxScope } from '@pimiento/backend-tax-application';
import { TaxScope as TaxScopeMessage } from '@pimiento/backend-tax-grpc';

export const TAX_SCOPE_MESSAGES: Readonly<Record<TaxScope, TaxScopeMessage>> = {
  [TaxScope.line]: TaxScopeMessage.TAX_SCOPE_LINE,
  [TaxScope.order]: TaxScopeMessage.TAX_SCOPE_ORDER,
};
