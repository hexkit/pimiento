import { type ProductTag, type ProductType } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ProductValueKind } from '../models/ProductValueKind.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_VALUE_CREATED_STATUS: number = 201;

export async function createProductValue(
  world: E2eWorld,
  name: string,
  productValueKind: ProductValueKind,
  value: string,
  storeId: string,
): Promise<void> {
  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    productValueKind.createOperation,
    { body: { value }, pathParameters: { storeId } },
  );

  assertStatus(response, PRODUCT_VALUE_CREATED_STATUS);

  const productValue: ProductTag | ProductType = requireContractBody(
    response,
    productValueKind.schemaName,
  );

  world.resources.record(productValueKind.resourceKind, value, {
    id: productValue.id,
    storeId: productValue.storeId,
  });
}
