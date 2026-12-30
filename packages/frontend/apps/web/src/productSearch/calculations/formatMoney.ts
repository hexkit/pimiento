import { type ProductVariantPrice } from '@pimiento/backend-http';

import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';

const ISO_4217_CODE_PATTERN: RegExp = /^[a-z]{3}$/;
const MINIMUM_SHOWN_DECIMALS: number = 2;

export function formatMoney(price: ProductVariantPrice): string {
  const amount: string = formatPriceAmount(price);

  if (!ISO_4217_CODE_PATTERN.test(price.currencyCode)) {
    return `${amount} ${price.currencyCode.toUpperCase()}`;
  }

  return new Intl.NumberFormat('en-IE', {
    currency: price.currencyCode,
    maximumFractionDigits: Math.max(price.decimals, MINIMUM_SHOWN_DECIMALS),
    style: 'currency',
  }).format(Number(amount));
}
