import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';

import { type Cart } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchCartsOperation } from '../data/cartHttpOperations.js';
import { sendCartOperation } from './sendCartOperation.js';

const CARTS_FOUND_STATUS: number = 200;
const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForNoCarts(
  world: E2eWorld,
  name: string,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;

  for (;;) {
    const response: RecordedHttpResponse = await sendCartOperation(
      world,
      name,
      searchCartsOperation,
      {},
    );

    assertStatus(response, CARTS_FOUND_STATUS);

    const carts: Cart[] = requireContractBody(response, 'CartPage').items;

    if (carts.length === 0 || Date.now() >= deadline) {
      assert.deepEqual(carts, []);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
