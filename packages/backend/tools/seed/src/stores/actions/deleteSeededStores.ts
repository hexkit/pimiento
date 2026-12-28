import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyStoreResponse,
  type Store,
} from '@pimiento/backend-store-store-grpc';

import { deleteFulfillment } from '../../fulfillment/actions/deleteFulfillment.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deletePriceRegions } from '../../priceRegions/actions/deletePriceRegions.js';
import { deleteCatalog } from '../../products/actions/deleteCatalog.js';
import { deleteTaxSetup } from '../../taxes/actions/deleteTaxSetup.js';
import { isSeededStoreName } from '../calculations/isSeededStoreName.js';
import { SEED_STORE_NAME_SUFFIX } from '../data/seedStoreNameSuffix.js';

export async function deleteSeededStores(
  grpcClients: GrpcClients,
): Promise<number> {
  const response: FindManyStoreResponse = await callGrpcUnary(
    grpcClients.store.findMany.bind(grpcClients.store),
    { filters: { ids: [], nameLike: SEED_STORE_NAME_SUFFIX.trim() } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  const seededStores: Store[] = response.stores.filter(
    (store: Store): boolean => isSeededStoreName(store.name),
  );

  for (const { id } of seededStores) {
    await deleteCatalog(grpcClients, id);
    await deleteFulfillment(grpcClients, id);
    await deletePriceRegions(grpcClients, id);
    await deleteTaxSetup(grpcClients, id);
    await callGrpcUnary(
      grpcClients.store.delete.bind(grpcClients.store),
      { id },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  return seededStores.length;
}
