import { randomUUID } from 'node:crypto';

import { type Store, type StoreCreation } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createStoreOperation } from '../data/storeHttpOperations.js';

const STORE_CREATED_STATUS: number = 201;

export async function createStore(
  world: E2eWorld,
  name: string,
  storeAlias: string,
): Promise<void> {
  const storeCreation: StoreCreation = {
    name: `${storeAlias} ${randomUUID()}`,
  };

  const response: RecordedHttpResponse = await world.send(name, {
    accessToken: world.resources.require('authentication', name).accessToken,
    body: storeCreation,
    operation: createStoreOperation,
  });

  assertStatus(response, STORE_CREATED_STATUS);

  const store: Store = requireContractBody(response, 'Store');

  world.resources.record('store', storeAlias, {
    id: store.id,
    name: store.name,
  });
}
