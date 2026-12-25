import {
  type ProductOption,
  type ProductOptionCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductOptionOperation } from '../data/productHttpOperations.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_OPTION_CREATED_STATUS: number = 201;

export async function createProductOption(
  world: E2eWorld,
  name: string,
  productOptionAlias: string,
  storeId: string,
  productOptionCreation: ProductOptionCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    createProductOptionOperation,
    { body: productOptionCreation, pathParameters: { storeId } },
  );

  assertStatus(response, PRODUCT_OPTION_CREATED_STATUS);

  const productOption: ProductOption = requireContractBody(
    response,
    'ProductOption',
  );

  world.resources.record('productOption', productOptionAlias, {
    id: productOption.id,
    storeId: productOption.storeId,
    values: productOption.values,
  });
}
