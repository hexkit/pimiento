import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import { type Cart } from '@pimiento/backend-http';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readCart } from './readCart.js';

const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForCart(
  world: E2eWorld,
  ownerName: string,
  read: (cart: Cart) => unknown,
  expected: unknown,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;

  for (;;) {
    const actual: unknown = read(await readCart(world, ownerName));

    if (isDeepStrictEqual(actual, expected) || Date.now() >= deadline) {
      assert.deepEqual(actual, expected);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
