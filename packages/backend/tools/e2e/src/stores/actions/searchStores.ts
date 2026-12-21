import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchStoresOperation } from '../data/storeHttpOperations.js';

export async function searchStores(
  world: E2eWorld,
  name: string,
  page: number,
  pageSize: number,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation: searchStoresOperation,
    query: {
      page: page.toString(),
      pageSize: pageSize.toString(),
    },
  });
}
