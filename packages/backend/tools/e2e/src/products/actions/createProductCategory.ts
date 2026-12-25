import {
  type ProductCategory,
  type ProductCategoryCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductCategoryOperation } from '../data/productHttpOperations.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_CATEGORY_CREATED_STATUS: number = 201;

export async function createProductCategory(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
  storeId: string,
  productCategoryCreation: ProductCategoryCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    createProductCategoryOperation,
    { body: productCategoryCreation, pathParameters: { storeId } },
  );

  assertStatus(response, PRODUCT_CATEGORY_CREATED_STATUS);

  const productCategory: ProductCategory = requireContractBody(
    response,
    'ProductCategory',
  );

  world.resources.record('productCategory', productCategoryAlias, {
    id: productCategory.id,
    storeId: productCategory.storeId,
  });
}
