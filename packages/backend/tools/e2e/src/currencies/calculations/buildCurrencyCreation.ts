import { type CurrencyCreation } from '@pimiento/backend-http';

const CURRENCY_DECIMAL_DIGITS: number = 2;
const CURRENCY_NATIVE_SYMBOL: string = '¤';
const MAXIMUM_CURRENCY_SYMBOL_LENGTH: number = 16;

export function buildCurrencyCreation(
  code: string,
  name: string,
): CurrencyCreation {
  return {
    code,
    decimalDigits: CURRENCY_DECIMAL_DIGITS,
    name,
    nativeSymbol: CURRENCY_NATIVE_SYMBOL,
    symbol: code.slice(0, MAXIMUM_CURRENCY_SYMBOL_LENGTH),
  };
}
