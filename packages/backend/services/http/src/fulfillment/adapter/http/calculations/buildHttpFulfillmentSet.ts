import { type FulfillmentSet } from '@pimiento/backend-fulfillment-grpc';
import { type FulfillmentSet as HttpFulfillmentSet } from '@pimiento/backend-http';

export function buildHttpFulfillmentSet(
  fulfillmentSet: FulfillmentSet | undefined,
): HttpFulfillmentSet {
  if (fulfillmentSet === undefined) {
    throw new Error(
      'The fulfillment set service answered without a fulfillment set',
    );
  }

  return {
    id: fulfillmentSet.id,
    name: fulfillmentSet.name,
    stockLocationId: fulfillmentSet.stockLocationId,
    storeId: fulfillmentSet.storeId,
  };
}
