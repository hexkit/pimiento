import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { TaxCurrencyMismatchError } from '../models/TaxCurrencyMismatchError.js';

export function assertOrderCurrency(
  currencyCode: string,
  context: TaxCalculationContext,
): void {
  if (currencyCode !== context.order.currencyCode) {
    throw new TaxCurrencyMismatchError();
  }
}
