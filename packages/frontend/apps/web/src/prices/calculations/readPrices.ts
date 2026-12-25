import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { type Price } from '../models/Price.ts';
import { parsePriceAmount } from './parsePriceAmount.ts';

export function readPrices(formData: FormData): Price[] | undefined {
  const amounts: string[] = readFormTexts(formData, 'priceAmount');
  const currencyCodes: string[] = readFormTexts(formData, 'priceCurrencyCode');
  const prices: Price[] = currencyCodes.flatMap(
    (currencyCode: string, index: number): Price[] => {
      const amount: ReturnType<typeof parsePriceAmount> = parsePriceAmount(
        amounts[index] ?? '',
      );

      return amount === undefined ? [] : [{ ...amount, currencyCode }];
    },
  );

  return prices.length === currencyCodes.length ? prices : undefined;
}
