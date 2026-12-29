import { type TaxDecimal } from '@pimiento/backend-http';

import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';

const PERCENTAGE_DECIMALS: number = 2;

export function formatPercentage({ decimals, value }: TaxDecimal): string {
  return decimals >= PERCENTAGE_DECIMALS
    ? formatPriceAmount({ decimals: decimals - PERCENTAGE_DECIMALS, value })
    : `${String(value)}${'0'.repeat(value === 0 ? 0 : PERCENTAGE_DECIMALS - decimals)}`;
}
