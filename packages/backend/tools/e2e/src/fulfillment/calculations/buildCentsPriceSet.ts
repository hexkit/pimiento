import { type ShippingOptionPriceSetCreation } from '@pimiento/backend-http';

const CENTS_DECIMALS: number = 2;

export function buildCentsPriceSet(
  currencyCode: string,
  cents: number,
): ShippingOptionPriceSetCreation {
  return {
    prices: [{ currencyCode, decimals: CENTS_DECIMALS, value: cents }],
  };
}
