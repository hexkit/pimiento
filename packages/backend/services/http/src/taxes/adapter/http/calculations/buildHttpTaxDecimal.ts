import { type TaxDecimal } from '@pimiento/backend-http';
import { type Decimal } from '@pimiento/backend-tax-grpc';

import { requireAnsweredField } from './requireAnsweredField.js';

export function buildHttpTaxDecimal(decimal: Decimal | undefined): TaxDecimal {
  const { decimals, value }: Decimal = requireAnsweredField(
    decimal,
    'a decimal',
  );

  return { decimals, value: Number(value) };
}
