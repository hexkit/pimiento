import { type Product, type ProductCreation } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductOperation } from '../data/productHttpOperations.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_CREATED_STATUS: number = 201;

export async function createProduct(
  world: E2eWorld,
  name: string,
  productAlias: string,
  storeId: string,
  productCreation: ProductCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    createProductOperation,
    { body: productCreation, pathParameters: { storeId } },
  );

  assertStatus(response, PRODUCT_CREATED_STATUS);

  const product: Product = requireContractBody(response, 'Product');

  world.resources.record('product', productAlias, {
    id: product.id,
    storeId: product.storeId,
  });
}
