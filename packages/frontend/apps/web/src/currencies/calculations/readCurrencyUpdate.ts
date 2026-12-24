import { type CurrencyCreation } from '@pimiento/backend-http';

import { readFormText } from '../../users/calculations/readFormText.ts';

export function readCurrencyUpdate(
  formData: FormData,
): Omit<CurrencyCreation, 'code'> {
  return {
    decimalDigits: Number.parseInt(readFormText(formData, 'decimalDigits'), 10),
    name: readFormText(formData, 'name').trim(),
    nativeSymbol: readFormText(formData, 'nativeSymbol').trim(),
    symbol: readFormText(formData, 'symbol').trim(),
  };
}
