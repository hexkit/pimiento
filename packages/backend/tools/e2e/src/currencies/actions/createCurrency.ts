import { type Currency } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { buildScenarioCurrencyCode } from '../../scenarios/calculations/buildScenarioCurrencyCode.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { buildCurrencyCreation } from '../calculations/buildCurrencyCreation.js';
import { createCurrencyOperation } from '../data/currencyHttpOperations.js';
import { sendCurrencyOperation } from './sendCurrencyOperation.js';

const CURRENCY_CREATED_STATUS: number = 201;

export async function createCurrency(
  world: E2eWorld,
  name: string,
  currencyAlias: string,
): Promise<void> {
  const response: RecordedHttpResponse = await sendCurrencyOperation(
    world,
    name,
    createCurrencyOperation,
    { body: buildCurrencyCreation(buildScenarioCurrencyCode(), currencyAlias) },
  );

  assertStatus(response, CURRENCY_CREATED_STATUS);

  const currency: Currency = requireContractBody(response, 'Currency');

  world.resources.record('currency', currencyAlias, { code: currency.code });
}
