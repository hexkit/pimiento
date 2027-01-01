import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyPriceRegionCountryResponse,
  type PriceRegionCountry,
  type PriceRegionCountryServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import { PRICE_GRPC_TIMEOUT_MILLISECONDS } from '../data/priceGrpcTimeoutMilliseconds.js';

export async function findManyPriceRegionCountries(
  priceRegionCountryServiceClient: PriceRegionCountryServiceClient,
  regionIds: string[],
): Promise<PriceRegionCountry[]> {
  if (regionIds.length === 0) {
    return [];
  }

  const response: FindManyPriceRegionCountryResponse = await callGrpcUnary(
    priceRegionCountryServiceClient.findMany.bind(
      priceRegionCountryServiceClient,
    ),
    { filters: { countryCodes: [], regionIds, storeIds: [] } },
    PRICE_GRPC_TIMEOUT_MILLISECONDS,
  );

  return response.priceRegionCountries;
}
