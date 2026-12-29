import { type TaxRoundingLevel as HttpTaxRoundingLevel } from '@pimiento/backend-http';
import { TaxRoundingLevel } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_ROUNDING_LEVEL_BY_HTTP_TAX_ROUNDING_LEVEL: Readonly<
  Record<HttpTaxRoundingLevel, TaxRoundingLevel>
> = {
  line: TaxRoundingLevel.TAX_ROUNDING_LEVEL_LINE,
  order: TaxRoundingLevel.TAX_ROUNDING_LEVEL_ORDER,
};
