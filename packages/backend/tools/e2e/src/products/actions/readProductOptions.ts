import { type ProductOption } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchProductOptionsOperation } from '../data/productHttpOperations.js';
import { type ScenarioProductOption } from '../models/ScenarioProductOption.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_OPTIONS_FOUND_STATUS: number = 200;

export async function readProductOptions(
  world: E2eWorld,
  name: string,
  productOptionAlias: string,
): Promise<ProductOption[]> {
  const productOption: ScenarioProductOption = world.resources.require(
    'productOption',
    productOptionAlias,
  );

  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    searchProductOptionsOperation,
    {
      pathParameters: { storeId: productOption.storeId },
      query: { ids: productOption.id },
    },
  );

  assertStatus(response, PRODUCT_OPTIONS_FOUND_STATUS);

  return requireContractBody(response, 'ProductOptionPage').items;
}
