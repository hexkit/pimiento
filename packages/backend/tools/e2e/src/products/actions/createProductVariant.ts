import {
  type ProductVariant,
  type ProductVariantCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductVariantOperation } from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_VARIANT_CREATED_STATUS: number = 201;

export async function createProductVariant(
  world: E2eWorld,
  name: string,
  productVariantAlias: string,
  product: ScenarioProduct,
  productVariantCreation: ProductVariantCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    createProductVariantOperation,
    {
      body: productVariantCreation,
      pathParameters: { productId: product.id, storeId: product.storeId },
    },
  );

  assertStatus(response, PRODUCT_VARIANT_CREATED_STATUS);

  const productVariant: ProductVariant = requireContractBody(
    response,
    'ProductVariant',
  );

  world.resources.record('productVariant', productVariantAlias, {
    id: productVariant.id,
    productId: productVariant.productId,
    storeId: productVariant.storeId,
  });
}
