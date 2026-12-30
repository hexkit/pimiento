import { type ProductSearch } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import {
  searchPublishedProductsOfStoreOperation,
  searchPublishedProductsOperation,
} from '../data/productHttpOperations.js';
import { sendProductOperation } from './sendProductOperation.js';

export async function searchPublishedProducts(
  world: E2eWorld,
  name: string,
  productSearch: ProductSearch,
  storeId?: string,
): Promise<RecordedHttpResponse> {
  if (storeId === undefined) {
    return sendProductOperation(world, name, searchPublishedProductsOperation, {
      body: productSearch,
    });
  }

  return sendProductOperation(
    world,
    name,
    searchPublishedProductsOfStoreOperation,
    { body: productSearch, pathParameters: { storeId } },
  );
}
