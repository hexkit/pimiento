import { type ShippingOptionPrice } from '@pimiento/backend-http';

export function formatPriceAmount(
  price: Pick<ShippingOptionPrice, 'decimals' | 'value'>,
): string {
  if (price.decimals === 0) {
    return String(price.value);
  }

  const digits: string = String(price.value).padStart(price.decimals + 1, '0');

  return `${digits.slice(0, -price.decimals)}.${digits.slice(-price.decimals)}`;
}
