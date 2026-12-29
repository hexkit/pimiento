import { type TaxClass, type TaxClassCreation } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxClassOperation } from '../data/taxHttpOperations.js';
import { sendTaxOperation } from './sendTaxOperation.js';

const TAX_CLASS_CREATED_STATUS: number = 201;

export async function createTaxClass(
  world: E2eWorld,
  name: string,
  taxClassAlias: string,
  storeId: string,
  taxClassCreation: TaxClassCreation,
): Promise<void> {
  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    createTaxClassOperation,
    { body: taxClassCreation, pathParameters: { storeId } },
  );

  assertStatus(response, TAX_CLASS_CREATED_STATUS);

  const taxClass: TaxClass = requireContractBody(response, 'TaxClass');

  world.resources.record('taxClass', taxClassAlias, {
    id: taxClass.id,
    storeId: taxClass.storeId,
  });
}
