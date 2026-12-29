import { type TaxRule, type TaxRuleCreation } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxRuleOperation } from '../data/taxHttpOperations.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { sendTaxOperation } from './sendTaxOperation.js';

const TAX_RULE_CREATED_STATUS: number = 201;

export async function createTaxRule(
  world: E2eWorld,
  name: string,
  taxRuleAlias: string,
  tax: ScenarioTaxItem,
  taxRuleCreation: TaxRuleCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    createTaxRuleOperation,
    {
      body: taxRuleCreation,
      pathParameters: { storeId: tax.storeId, taxId: tax.id },
    },
  );

  assertStatus(response, TAX_RULE_CREATED_STATUS);

  const { id, storeId, taxId }: TaxRule = requireContractBody(
    response,
    'TaxRule',
  );

  world.resources.record('taxRule', taxRuleAlias, { id, storeId, taxId });
}
