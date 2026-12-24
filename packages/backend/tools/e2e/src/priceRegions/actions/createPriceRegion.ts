import {
  type PriceRegion,
  type PriceRegionCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createPriceRegionOperation } from '../data/priceRegionHttpOperations.js';
import { sendPriceRegionOperation } from './sendPriceRegionOperation.js';

const PRICE_REGION_CREATED_STATUS: number = 201;

export async function createPriceRegion(
  world: E2eWorld,
  name: string,
  priceRegionAlias: string,
  storeId: string,
  priceRegionCreation: PriceRegionCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendPriceRegionOperation(
    world,
    name,
    createPriceRegionOperation,
    { body: priceRegionCreation, pathParameters: { storeId } },
  );

  assertStatus(response, PRICE_REGION_CREATED_STATUS);

  const priceRegion: PriceRegion = requireContractBody(response, 'PriceRegion');

  world.resources.record('priceRegion', priceRegionAlias, {
    id: priceRegion.id,
    storeId: priceRegion.storeId,
  });
}
