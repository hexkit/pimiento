import {
  type Tax,
  type TaxRequirement,
  type TaxZone,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type TaxItemKind } from '../models/TaxItemKind.js';
import { recordTaxItem } from './recordTaxItem.js';
import { sendTaxOperation } from './sendTaxOperation.js';

const TAX_ITEM_CREATED_STATUS: number = 201;

export async function createTaxItem(
  world: E2eWorld,
  name: string,
  taxItemKind: TaxItemKind,
  taxItemAlias: string,
  storeId: string,
  taxItemCreation: object,
): Promise<void> {
  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    taxItemKind.createOperation,
    { body: taxItemCreation, pathParameters: { storeId } },
  );

  assertStatus(response, TAX_ITEM_CREATED_STATUS);

  const taxItem: Tax | TaxRequirement | TaxZone = requireContractBody(
    response,
    taxItemKind.schemaName,
  );

  recordTaxItem(world, taxItemKind, taxItemAlias, taxItem);
}
