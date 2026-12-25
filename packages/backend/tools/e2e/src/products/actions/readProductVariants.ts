import { type ProductVariant } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchProductVariantsOperation } from '../data/productHttpOperations.js';
import { type ScenarioProductVariant } from '../models/ScenarioProductVariant.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_VARIANTS_FOUND_STATUS: number = 200;

export async function readProductVariants(
  world: E2eWorld,
  name: string,
  productVariantAlias: string,
): Promise<ProductVariant[]> {
  const productVariant: ScenarioProductVariant = world.resources.require(
    'productVariant',
    productVariantAlias,
  );

  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    searchProductVariantsOperation,
    {
      pathParameters: {
        productId: productVariant.productId,
        storeId: productVariant.storeId,
      },
      query: { ids: productVariant.id },
    },
  );

  assertStatus(response, PRODUCT_VARIANTS_FOUND_STATUS);

  return requireContractBody(response, 'ProductVariantPage').items;
}
