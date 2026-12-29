import { type TaxDecimal } from '@pimiento/backend-http';

import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';

export function describeTaxAmount(
  amount: TaxDecimal,
  currencyCode: string,
): string {
  return `${formatPriceAmount(amount)} ${currencyCode.toUpperCase()}`;
}
