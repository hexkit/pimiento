import { type CreateCurrency } from '@pimiento/backend-price-currency-grpc';

import { type SeedCurrencyCode } from '../models/SeedCurrencyCode.js';

export const SEED_CURRENCIES: readonly (CreateCurrency & {
  code: SeedCurrencyCode;
})[] = [
  {
    code: 'eur',
    decimalDigits: 2,
    name: 'Euro',
    nativeSymbol: '€',
    symbol: '€',
  },
  {
    code: 'gbp',
    decimalDigits: 2,
    name: 'British Pound',
    nativeSymbol: '£',
    symbol: '£',
  },
  {
    code: 'usd',
    decimalDigits: 2,
    name: 'US Dollar',
    nativeSymbol: '$',
    symbol: 'US$',
  },
];
