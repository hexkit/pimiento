import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CreateCurrency,
  type Currency,
  type FindManyCurrencyResponse,
} from '@pimiento/backend-price-currency-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { SEED_CURRENCIES } from '../data/seedCurrencies.js';

export async function createMissingCurrencies({
  currency: currencyClient,
}: GrpcClients): Promise<string[]> {
  const response: FindManyCurrencyResponse = await callGrpcUnary(
    currencyClient.findMany.bind(currencyClient),
    {
      filters: {
        codes: SEED_CURRENCIES.map(
          (currency: CreateCurrency): string => currency.code,
        ),
      },
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  const existingCodes: ReadonlySet<string> = new Set(
    response.currencies.map((currency: Currency): string => currency.code),
  );
  const missingCurrencies: CreateCurrency[] = SEED_CURRENCIES.filter(
    (currency: CreateCurrency): boolean => !existingCodes.has(currency.code),
  );

  if (missingCurrencies.length > 0) {
    await callGrpcUnary(
      currencyClient.createMany.bind(currencyClient),
      { currencies: missingCurrencies },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  return missingCurrencies.map(
    (currency: CreateCurrency): string => currency.code,
  );
}
