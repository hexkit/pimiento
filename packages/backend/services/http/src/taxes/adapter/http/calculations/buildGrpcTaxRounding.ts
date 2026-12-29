import { type TaxRounding as HttpTaxRounding } from '@pimiento/backend-http';
import { type TaxRounding } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_ROUNDING_LEVEL_BY_HTTP_TAX_ROUNDING_LEVEL } from '../data/grpcTaxRoundingLevelByHttpTaxRoundingLevel.js';
import { GRPC_TAX_ROUNDING_MODE_BY_HTTP_TAX_ROUNDING_MODE } from '../data/grpcTaxRoundingModeByHttpTaxRoundingMode.js';

export function buildGrpcTaxRounding(rounding: HttpTaxRounding): TaxRounding {
  return {
    level: GRPC_TAX_ROUNDING_LEVEL_BY_HTTP_TAX_ROUNDING_LEVEL[rounding.level],
    mode: GRPC_TAX_ROUNDING_MODE_BY_HTTP_TAX_ROUNDING_MODE[rounding.mode],
  };
}
