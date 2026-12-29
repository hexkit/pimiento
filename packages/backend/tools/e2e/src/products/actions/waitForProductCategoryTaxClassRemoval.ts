import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import { type ProductCategory } from '@pimiento/backend-http';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readProductCategories } from './readProductCategories.js';

const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForProductCategoryTaxClassRemoval(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;

  for (;;) {
    const taxClassIds: (string | null)[] = (
      await readProductCategories(world, name, productCategoryAlias)
    ).map(
      (productCategory: ProductCategory): string | null =>
        productCategory.taxClassId,
    );

    if (isDeepStrictEqual(taxClassIds, [null]) || Date.now() >= deadline) {
      assert.deepEqual(taxClassIds, [null]);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
