import { type StoreManager } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { listStoreManagersOperation } from '../data/storeHttpOperations.js';
import { sendStoreManagerOperation } from './sendStoreManagerOperation.js';

const STORE_MANAGERS_LISTED_STATUS: number = 200;

export async function listStoreManagerUserIds(
  world: E2eWorld,
  name: string,
  storeAlias: string,
  timeoutMs: number,
): Promise<string[]> {
  const response: RecordedHttpResponse = await sendStoreManagerOperation(
    world,
    name,
    listStoreManagersOperation,
    world.resources.require('store', storeAlias).id,
    undefined,
    timeoutMs,
  );

  assertStatus(response, STORE_MANAGERS_LISTED_STATUS);

  return requireContractBody(response, 'StoreManagerList').managers.map(
    (manager: StoreManager): string => manager.userId,
  );
}
