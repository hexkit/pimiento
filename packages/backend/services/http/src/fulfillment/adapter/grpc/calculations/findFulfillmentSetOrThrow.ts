import {
  type FindOneFulfillmentSetResponse,
  type FulfillmentSet,
  type FulfillmentSetServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../data/fulfillmentGrpcTimeoutMilliseconds.js';

export async function findFulfillmentSetOrThrow(
  fulfillmentSetServiceClient: FulfillmentSetServiceClient,
  storeId: string,
  fulfillmentSetId: string,
): Promise<FulfillmentSet> {
  const response: FindOneFulfillmentSetResponse = await callGrpcUnary(
    fulfillmentSetServiceClient.findOne.bind(fulfillmentSetServiceClient),
    {
      filters: {
        ids: [fulfillmentSetId],
        stockLocationIds: [],
        storeIds: [storeId],
      },
    },
    FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.fulfillmentSet === undefined) {
    throw new ProblemError('fulfillment-set-not-found');
  }

  return response.fulfillmentSet;
}
