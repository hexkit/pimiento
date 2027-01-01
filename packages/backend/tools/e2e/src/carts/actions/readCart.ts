import assert from 'node:assert/strict';

import { type Cart } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchCartsOperation } from '../data/cartHttpOperations.js';
import { sendCartOperation } from './sendCartOperation.js';

const CARTS_FOUND_STATUS: number = 200;

export async function readCart(
  world: E2eWorld,
  ownerName: string,
): Promise<Cart> {
  const response: RecordedHttpResponse = await sendCartOperation(
    world,
    ownerName,
    searchCartsOperation,
    { query: { ids: world.resources.require('cart', ownerName).id } },
  );

  assertStatus(response, CARTS_FOUND_STATUS);

  const [cart]: Cart[] = requireContractBody(response, 'CartPage').items;

  assert.ok(cart, `"${ownerName}" does not find their cart`);

  return cart;
}
