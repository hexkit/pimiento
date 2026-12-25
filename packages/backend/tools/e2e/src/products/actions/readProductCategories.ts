import { type ProductCategory } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchProductCategoriesOperation } from '../data/productHttpOperations.js';
import { type ScenarioProductCategory } from '../models/ScenarioProductCategory.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_CATEGORIES_FOUND_STATUS: number = 200;

export async function readProductCategories(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
): Promise<ProductCategory[]> {
  const productCategory: ScenarioProductCategory = world.resources.require(
    'productCategory',
    productCategoryAlias,
  );

  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    searchProductCategoriesOperation,
    {
      pathParameters: { storeId: productCategory.storeId },
      query: { ids: productCategory.id },
    },
  );

  assertStatus(response, PRODUCT_CATEGORIES_FOUND_STATUS);

  return requireContractBody(response, 'ProductCategoryPage').items;
}
