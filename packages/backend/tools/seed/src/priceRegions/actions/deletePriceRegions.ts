import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type FindManyPriceRegionResponse } from '@pimiento/backend-price-currency-grpc';

import { deleteStoreEntities } from '../../grpc/actions/deleteStoreEntities.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';

export async function deletePriceRegions(
  { priceRegion: priceRegionClient }: GrpcClients,
  storeId: string,
): Promise<void> {
  const { priceRegions }: FindManyPriceRegionResponse = await callGrpcUnary(
    priceRegionClient.findMany.bind(priceRegionClient),
    { filters: { ids: [], storeIds: [storeId] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await deleteStoreEntities(
    priceRegionClient.deleteMany.bind(priceRegionClient),
    storeId,
    priceRegions,
  );
}
