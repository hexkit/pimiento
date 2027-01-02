import { type Cart } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createCartOperation } from '../data/cartHttpOperations.js';
import { sendCartOperation } from './sendCartOperation.js';

const CART_CREATED_STATUS: number = 201;

export async function createCart(
  world: E2eWorld,
  name: string,
  storeId: string,
  countryCode: string,
): Promise<void> {
  const response: RecordedHttpResponse = await sendCartOperation(
    world,
    name,
    createCartOperation,
    { body: { countryCode, storeId } },
  );

  assertStatus(response, CART_CREATED_STATUS);

  const cart: Cart = requireContractBody(response, 'Cart');

  world.resources.record('cart', name, { id: cart.id, storeId: cart.store.id });
}
