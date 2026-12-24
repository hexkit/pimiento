import { setTimeout } from 'node:timers/promises';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { deleteCurrencyOperation } from '../data/currencyHttpOperations.js';
import { sendCurrencyOperation } from './sendCurrencyOperation.js';

const CURRENCY_DELETED_STATUS: number = 204;
const CURRENCY_IN_USE_STATUS: number = 409;
const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForCurrencyDeletion(
  world: E2eWorld,
  name: string,
  currencyAlias: string,
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;
  const currencyCode: string = world.resources.require(
    'currency',
    currencyAlias,
  ).code;

  for (;;) {
    const response: RecordedHttpResponse = await sendCurrencyOperation(
      world,
      name,
      deleteCurrencyOperation,
      { pathParameters: { currencyCode } },
    );

    if (response.status !== CURRENCY_IN_USE_STATUS || Date.now() >= deadline) {
      assertStatus(response, CURRENCY_DELETED_STATUS);

      return;
    }

    await setTimeout(POLL_INTERVAL_MS);
  }
}
