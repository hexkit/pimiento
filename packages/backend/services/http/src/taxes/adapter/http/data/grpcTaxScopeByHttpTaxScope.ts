import { type TaxScope as HttpTaxScope } from '@pimiento/backend-http';
import { TaxScope } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_SCOPE_BY_HTTP_TAX_SCOPE: Readonly<
  Record<HttpTaxScope, TaxScope>
> = {
  line: TaxScope.TAX_SCOPE_LINE,
  order: TaxScope.TAX_SCOPE_ORDER,
};
