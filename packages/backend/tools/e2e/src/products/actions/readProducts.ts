import { type Product } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchProductsOperation } from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCTS_FOUND_STATUS: number = 200;

export async function readProducts(
  world: E2eWorld,
  name: string,
  productAlias: string,
): Promise<Product[]> {
  const product: ScenarioProduct = world.resources.require(
    'product',
    productAlias,
  );

  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    searchProductsOperation,
    {
      pathParameters: { storeId: product.storeId },
      query: { ids: product.id },
    },
  );

  assertStatus(response, PRODUCTS_FOUND_STATUS);

  return requireContractBody(response, 'ProductPage').items;
}
