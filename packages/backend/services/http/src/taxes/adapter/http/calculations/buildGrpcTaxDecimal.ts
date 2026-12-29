import { type TaxDecimal } from '@pimiento/backend-http';
import { type Decimal } from '@pimiento/backend-tax-grpc';

export function buildGrpcTaxDecimal(decimal: TaxDecimal): Decimal {
  return { decimals: decimal.decimals, value: BigInt(decimal.value) };
}
