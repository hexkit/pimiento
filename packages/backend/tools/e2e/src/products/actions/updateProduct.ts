import { type ProductUpdate } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { updateProductOperation } from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { sendProductOperation } from './sendProductOperation.js';

export async function updateProduct(
  world: E2eWorld,
  name: string,
  productAlias: string,
  productUpdate: ProductUpdate,
): Promise<RecordedHttpResponse> {
  const product: ScenarioProduct = world.resources.require(
    'product',
    productAlias,
  );

  return sendProductOperation(world, name, updateProductOperation, {
    body: productUpdate,
    pathParameters: { productId: product.id, storeId: product.storeId },
  });
}
