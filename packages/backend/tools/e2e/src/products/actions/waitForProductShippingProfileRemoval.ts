import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import { type Product } from '@pimiento/backend-http';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readProducts } from './readProducts.js';

const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForProductShippingProfileRemoval(
  world: E2eWorld,
  name: string,
  productAlias: string,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;

  for (;;) {
    const shippingProfileIds: (string | null)[] = (
      await readProducts(world, name, productAlias)
    ).map((product: Product): string | null => product.shippingProfileId);

    if (
      isDeepStrictEqual(shippingProfileIds, [null]) ||
      Date.now() >= deadline
    ) {
      assert.deepEqual(shippingProfileIds, [null]);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
