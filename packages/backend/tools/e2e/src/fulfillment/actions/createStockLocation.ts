import {
  type StockLocation,
  type StockLocationCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createStockLocationOperation } from '../data/fulfillmentHttpOperations.js';
import { STOCK_LOCATION_ADDRESS } from '../data/fulfillmentStockLocationAddress.js';
import { sendFulfillmentOperation } from './sendFulfillmentOperation.js';

const STOCK_LOCATION_CREATED_STATUS: number = 201;

export async function createStockLocation(
  world: E2eWorld,
  name: string,
  stockLocationAlias: string,
  storeId: string,
): Promise<void> {
  const stockLocationCreation: StockLocationCreation = {
    address: STOCK_LOCATION_ADDRESS,
    name: stockLocationAlias,
  };

  const response: RecordedHttpResponse = await sendFulfillmentOperation(
    world,
    name,
    createStockLocationOperation,
    { storeId },
    stockLocationCreation,
  );

  assertStatus(response, STOCK_LOCATION_CREATED_STATUS);

  const stockLocation: StockLocation = requireContractBody(
    response,
    'StockLocation',
  );

  world.resources.record('stockLocation', stockLocationAlias, {
    id: stockLocation.id,
    storeId: stockLocation.storeId,
  });
}
