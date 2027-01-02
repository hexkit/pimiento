import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type CreatePriceRegion } from '@pimiento/backend-price-currency-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { type SeedPriceRegion } from '../models/SeedPriceRegion.js';

export async function createPriceRegions(
  { priceRegion: priceRegionClient }: GrpcClients,
  storeId: string,
  priceRegions: readonly SeedPriceRegion[],
): Promise<void> {
  await callGrpcUnary(
    priceRegionClient.createMany.bind(priceRegionClient),
    {
      priceRegions: priceRegions.map(
        (priceRegion: SeedPriceRegion): CreatePriceRegion => ({
          countryCodes: [...priceRegion.countryCodes],
          currencyCode: priceRegion.currencyCode,
          name: priceRegion.name,
          pricesIncludeTax: priceRegion.pricesIncludeTax,
          storeId,
        }),
      ),
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
}
