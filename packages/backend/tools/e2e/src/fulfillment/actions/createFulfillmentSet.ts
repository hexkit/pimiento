import {
  type FulfillmentSet,
  type FulfillmentSetCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createFulfillmentSetOperation } from '../data/fulfillmentHttpOperations.js';
import { sendFulfillmentOperation } from './sendFulfillmentOperation.js';

const FULFILLMENT_SET_CREATED_STATUS: number = 201;

export async function createFulfillmentSet(
  world: E2eWorld,
  name: string,
  fulfillmentSetAlias: string,
  storeId: string,
  stockLocationId: string,
): Promise<void> {
  const fulfillmentSetCreation: FulfillmentSetCreation = {
    name: fulfillmentSetAlias,
    stockLocationId,
  };

  const response: RecordedHttpResponse = await sendFulfillmentOperation(
    world,
    name,
    createFulfillmentSetOperation,
    { storeId },
    fulfillmentSetCreation,
  );

  assertStatus(response, FULFILLMENT_SET_CREATED_STATUS);

  const fulfillmentSet: FulfillmentSet = requireContractBody(
    response,
    'FulfillmentSet',
  );

  world.resources.record('fulfillmentSet', fulfillmentSetAlias, {
    id: fulfillmentSet.id,
    storeId: fulfillmentSet.storeId,
  });
}
