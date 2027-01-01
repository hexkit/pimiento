import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { findLowestPrice } from './findLowestPrice.js';
import { roundAmount } from './roundAmount.js';

/** The lowest price in the currency, as an amount that can be paid in it. */
export function findRoundedPrice(
  prices: readonly Price[],
  currency: Currency,
): MoneyAmount | null {
  const price: MoneyAmount | null = findLowestPrice(prices, currency.code);

  return price === null ? null : roundAmount(price, currency.decimalDigits);
}
