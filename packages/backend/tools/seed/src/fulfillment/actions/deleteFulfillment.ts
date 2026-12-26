import {
  type FindManyFulfillmentSetResponse,
  type FindManyShippingProfileResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { deleteStoreEntities } from '../../grpc/actions/deleteStoreEntities.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';

export async function deleteFulfillment(
  {
    fulfillmentSet: fulfillmentSetClient,
    shippingProfile: shippingProfileClient,
  }: GrpcClients,
  storeId: string,
): Promise<void> {
  const { fulfillmentSets }: FindManyFulfillmentSetResponse =
    await callGrpcUnary(
      fulfillmentSetClient.findMany.bind(fulfillmentSetClient),
      { filters: { ids: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  await deleteStoreEntities(
    fulfillmentSetClient.deleteMany.bind(fulfillmentSetClient),
    storeId,
    fulfillmentSets,
  );

  const { shippingProfiles }: FindManyShippingProfileResponse =
    await callGrpcUnary(
      shippingProfileClient.findMany.bind(shippingProfileClient),
      { filters: { ids: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  await deleteStoreEntities(
    shippingProfileClient.deleteMany.bind(shippingProfileClient),
    storeId,
    shippingProfiles,
  );
}
