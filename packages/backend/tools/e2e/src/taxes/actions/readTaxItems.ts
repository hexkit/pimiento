import {
  type Tax,
  type TaxRequirement,
  type TaxZone,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { type TaxItemKind } from '../models/TaxItemKind.js';
import { sendTaxOperation } from './sendTaxOperation.js';

const TAX_ITEMS_FOUND_STATUS: number = 200;

export async function readTaxItems(
  world: E2eWorld,
  name: string,
  taxItemKind: TaxItemKind,
  taxItemAlias: string,
): Promise<(Tax | TaxRequirement | TaxZone)[]> {
  const { id, storeId }: ScenarioTaxItem = world.resources.require(
    taxItemKind.resourceKind,
    taxItemAlias,
  );
  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    taxItemKind.searchOperation,
    { pathParameters: { storeId }, query: { ids: id } },
  );

  assertStatus(response, TAX_ITEMS_FOUND_STATUS);

  return requireContractBody(response, taxItemKind.pageSchemaName).items;
}
