import { type Currency as HttpCurrency } from '@pimiento/backend-http';
import { type Currency } from '@pimiento/backend-price-currency-grpc';

export function buildHttpCurrency(
  currency: Currency | undefined,
): HttpCurrency {
  if (currency === undefined) {
    throw new Error('The currency service answered without a currency');
  }

  return {
    code: currency.code,
    decimalDigits: currency.decimalDigits,
    name: currency.name,
    nativeSymbol: currency.nativeSymbol,
    symbol: currency.symbol,
  };
}
