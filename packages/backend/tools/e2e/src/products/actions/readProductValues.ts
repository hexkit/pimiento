import { type ProductTag, type ProductType } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ProductValueKind } from '../models/ProductValueKind.js';
import { type ScenarioProductValue } from '../models/ScenarioProductValue.js';
import { sendProductOperation } from './sendProductOperation.js';

const PRODUCT_VALUES_FOUND_STATUS: number = 200;

export async function readProductValues(
  world: E2eWorld,
  name: string,
  productValueKind: ProductValueKind,
  productValueAlias: string,
): Promise<string[]> {
  const productValue: ScenarioProductValue = world.resources.require(
    productValueKind.resourceKind,
    productValueAlias,
  );

  const response: RecordedHttpResponse = await sendProductOperation(
    world,
    name,
    productValueKind.searchOperation,
    {
      pathParameters: { storeId: productValue.storeId },
      query: { ids: productValue.id },
    },
  );

  assertStatus(response, PRODUCT_VALUES_FOUND_STATUS);

  return requireContractBody(
    response,
    productValueKind.pageSchemaName,
  ).items.map((item: ProductTag | ProductType): string => item.value);
}
