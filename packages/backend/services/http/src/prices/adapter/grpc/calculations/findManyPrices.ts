import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyPriceResponse,
  type Price,
  type PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import { PRICE_GRPC_TIMEOUT_MILLISECONDS } from '../data/priceGrpcTimeoutMilliseconds.js';

export async function findManyPrices(
  priceServiceClient: PriceServiceClient,
  priceSetIds: string[],
): Promise<Price[]> {
  if (priceSetIds.length === 0) {
    return [];
  }

  const response: FindManyPriceResponse = await callGrpcUnary(
    priceServiceClient.findMany.bind(priceServiceClient),
    { filters: { priceSetIds } },
    PRICE_GRPC_TIMEOUT_MILLISECONDS,
  );

  return response.prices;
}
