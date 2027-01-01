import {
  type CreateManyStockLocationResponse,
  type CreateStockLocation,
  type StockLocation,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { type SeedStockLocation } from '../models/SeedStockLocation.js';

export async function createStockLocations(
  { stockLocation: stockLocationClient }: GrpcClients,
  storeId: string,
  seedStockLocations: readonly SeedStockLocation[],
): Promise<Map<string, string>> {
  const { stockLocations }: CreateManyStockLocationResponse =
    await callGrpcUnary(
      stockLocationClient.createMany.bind(stockLocationClient),
      {
        stockLocations: seedStockLocations.map(
          ({ address, name }: SeedStockLocation): CreateStockLocation => ({
            address,
            name,
            storeId,
          }),
        ),
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  return indexIds(
    stockLocations,
    (stockLocation: StockLocation): string => stockLocation.name,
  );
}
