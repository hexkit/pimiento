import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import {
  type ProductSearch,
  type ProductSearchResult,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchPublishedProducts } from './searchPublishedProducts.js';

const POLL_INTERVAL_MS: number = 100;
const PRODUCTS_FOUND_STATUS: number = 200;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForPublishedProducts(
  world: E2eWorld,
  name: string,
  productAliases: string[],
  productSearch: ProductSearch,
  storeId?: string,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;
  const expectedIds: string[] = productAliases.map(
    (productAlias: string): string =>
      world.resources.require('product', productAlias).id,
  );

  for (;;) {
    const response: RecordedHttpResponse = await searchPublishedProducts(
      world,
      name,
      productSearch,
      storeId,
    );

    assertStatus(response, PRODUCTS_FOUND_STATUS);

    const foundIds: string[] = requireContractBody(
      response,
      'ProductSearchResultPage',
    ).items.map((product: ProductSearchResult): string => product.id);

    if (isDeepStrictEqual(foundIds, expectedIds) || Date.now() >= deadline) {
      assert.deepEqual(foundIds, expectedIds);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
