import { type TaxRule } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchTaxRulesOperation } from '../data/taxHttpOperations.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { sendTaxOperation } from './sendTaxOperation.js';

const TAX_RULES_FOUND_STATUS: number = 200;

export async function readTaxRules(
  world: E2eWorld,
  name: string,
  taxAlias: string,
): Promise<TaxRule[]> {
  const { id, storeId }: ScenarioTaxItem = world.resources.require(
    'tax',
    taxAlias,
  );
  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    searchTaxRulesOperation,
    { pathParameters: { storeId, taxId: id } },
  );

  assertStatus(response, TAX_RULES_FOUND_STATUS);

  return requireContractBody(response, 'TaxRulePage').items;
}
