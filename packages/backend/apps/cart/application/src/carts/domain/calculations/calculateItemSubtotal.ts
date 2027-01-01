import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { roundAmount } from './roundAmount.js';

export function calculateItemSubtotal(
  unitPrice: MoneyAmount | null,
  quantity: number,
  currency: Currency | null,
): MoneyAmount | null {
  return unitPrice === null || currency === null
    ? null
    : roundAmount(
        {
          decimals: unitPrice.decimals,
          value: unitPrice.value * BigInt(quantity),
        },
        currency.decimalDigits,
      );
}
