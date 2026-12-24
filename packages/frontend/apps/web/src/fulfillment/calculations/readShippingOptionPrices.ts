import { type ShippingOptionPrice } from '@pimiento/backend-http';

import { parsePriceAmount } from './parsePriceAmount.ts';

function readFormTexts(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .filter(
      (value: FormDataEntryValue): value is string => typeof value === 'string',
    );
}

export function readShippingOptionPrices(
  formData: FormData,
): ShippingOptionPrice[] | undefined {
  const amounts: string[] = readFormTexts(formData, 'priceAmount');
  const currencyCodes: string[] = readFormTexts(formData, 'priceCurrencyCode');
  const prices: ShippingOptionPrice[] = currencyCodes.flatMap(
    (currencyCode: string, index: number): ShippingOptionPrice[] => {
      const amount: ReturnType<typeof parsePriceAmount> = parsePriceAmount(
        amounts[index] ?? '',
      );

      return amount === undefined ? [] : [{ ...amount, currencyCode }];
    },
  );

  return prices.length === currencyCodes.length ? prices : undefined;
}
