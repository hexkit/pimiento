import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchStoresOperation } from '../data/storeHttpOperations.js';

export async function searchStores(
  world: E2eWorld,
  name: string,
  query: Readonly<Record<string, string>>,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation: searchStoresOperation,
    query,
  });
}
