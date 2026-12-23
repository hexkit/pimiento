import { CurrencyService } from '../../../currencies/domain/services/CurrencyService.js';
import { type Price } from '../models/Price.js';

const currencyService: CurrencyService = new CurrencyService();

export function isValidPrice(
  price: Pick<Price, 'currencyCode' | 'decimals' | 'value'>,
): boolean {
  return (
    price.value >= 0n &&
    currencyService.isValidCode(price.currencyCode) &&
    currencyService.isValidDecimalDigits(price.decimals)
  );
}
