import { type CreatePrice } from '@pimiento/backend-price-currency-grpc';

import { type SeedCentsByCurrency } from '../models/SeedCentsByCurrency.js';

const CENTS_DECIMALS: number = 2;

export function buildPrices(
  centsByCurrency: SeedCentsByCurrency,
): CreatePrice[] {
  return Object.entries(centsByCurrency).map(
    ([currencyCode, cents]: [string, bigint]): CreatePrice => ({
      currencyCode,
      decimals: CENTS_DECIMALS,
      value: cents,
    }),
  );
}
