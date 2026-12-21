import { type Store, type StorePage } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchStores } from './searchStores.js';

const FIRST_PAGE: number = 1;
const LARGEST_PAGE_SIZE: number = 50;
const STORES_LISTED_STATUS: number = 200;

export async function isStoreListed(
  world: E2eWorld,
  name: string,
  storeId: string,
): Promise<boolean> {
  for (let page: number = FIRST_PAGE; ; ++page) {
    const response: RecordedHttpResponse = await searchStores(world, name, {
      page: page.toString(),
      pageSize: LARGEST_PAGE_SIZE.toString(),
    });

    assertStatus(response, STORES_LISTED_STATUS);

    const storePage: StorePage = requireContractBody(response, 'StorePage');

    if (storePage.items.some((store: Store): boolean => store.id === storeId)) {
      return true;
    }

    if (storePage.items.length < LARGEST_PAGE_SIZE) {
      return false;
    }
  }
}
