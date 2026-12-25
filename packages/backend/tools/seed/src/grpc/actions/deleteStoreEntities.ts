import { callGrpcUnary, type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../data/grpcTimeoutMilliseconds.js';
import { type StoreEntitiesDeletion } from '../models/StoreEntitiesDeletion.js';

export async function deleteStoreEntities(
  deleteMany: GrpcUnaryMethod<StoreEntitiesDeletion, unknown>,
  storeId: string,
  entities: readonly { id: string }[],
): Promise<void> {
  if (entities.length === 0) {
    return;
  }

  await callGrpcUnary(
    deleteMany,
    {
      ids: entities.map((entity: { id: string }): string => entity.id),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
}
