import { type TaxDecimal } from '@pimiento/backend-http';
import { type Decimal } from '@pimiento/backend-tax-grpc';

import { buildGrpcTaxDecimal } from './buildGrpcTaxDecimal.js';

export function buildGrpcOptionalTaxDecimal(
  decimal: TaxDecimal | null | undefined,
): Decimal | undefined {
  return decimal === undefined || decimal === null
    ? undefined
    : buildGrpcTaxDecimal(decimal);
}
