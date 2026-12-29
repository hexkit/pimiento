import { type TaxRoundingMode as HttpTaxRoundingMode } from '@pimiento/backend-http';
import { TaxRoundingMode } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_ROUNDING_MODE_BY_HTTP_TAX_ROUNDING_MODE: Readonly<
  Record<HttpTaxRoundingMode, TaxRoundingMode>
> = {
  down: TaxRoundingMode.TAX_ROUNDING_MODE_DOWN,
  'half-even': TaxRoundingMode.TAX_ROUNDING_MODE_HALF_EVEN,
  'half-up': TaxRoundingMode.TAX_ROUNDING_MODE_HALF_UP,
  up: TaxRoundingMode.TAX_ROUNDING_MODE_UP,
};
