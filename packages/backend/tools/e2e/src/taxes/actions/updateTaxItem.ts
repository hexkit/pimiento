import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { type TaxItemKind } from '../models/TaxItemKind.js';
import { sendTaxOperation } from './sendTaxOperation.js';

export async function updateTaxItem(
  world: E2eWorld,
  name: string,
  taxItemKind: TaxItemKind,
  taxItemAlias: string,
  taxItemUpdate: object,
): Promise<RecordedHttpResponse> {
  const { id, storeId }: ScenarioTaxItem = world.resources.require(
    taxItemKind.resourceKind,
    taxItemAlias,
  );

  return sendTaxOperation(world, name, taxItemKind.updateOperation, {
    body: taxItemUpdate,
    pathParameters: { [taxItemKind.idParameterName]: id, storeId },
  });
}
