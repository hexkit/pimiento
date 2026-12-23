import {
  type ShippingProfile,
  type ShippingProfileCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createShippingProfileOperation } from '../data/fulfillmentHttpOperations.js';
import { sendFulfillmentOperation } from './sendFulfillmentOperation.js';

const SHIPPING_PROFILE_CREATED_STATUS: number = 201;

export async function createShippingProfile(
  world: E2eWorld,
  name: string,
  shippingProfileAlias: string,
  storeId: string,
): Promise<void> {
  const shippingProfileCreation: ShippingProfileCreation = {
    name: shippingProfileAlias,
  };

  const response: RecordedHttpResponse = await sendFulfillmentOperation(
    world,
    name,
    createShippingProfileOperation,
    { storeId },
    shippingProfileCreation,
  );

  assertStatus(response, SHIPPING_PROFILE_CREATED_STATUS);

  const shippingProfile: ShippingProfile = requireContractBody(
    response,
    'ShippingProfile',
  );

  world.resources.record('shippingProfile', shippingProfileAlias, {
    id: shippingProfile.id,
    storeId: shippingProfile.storeId,
  });
}
