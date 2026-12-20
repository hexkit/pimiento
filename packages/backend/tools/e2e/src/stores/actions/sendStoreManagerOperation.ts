import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';

const ANY_STORE_ID: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

export async function sendStoreManagerOperation(
  world: E2eWorld,
  name: string,
  operation: HttpOperation,
  userId: string | undefined,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation,
    pathParameters: {
      storeId: ANY_STORE_ID,
      ...(userId === undefined ? {} : { userId }),
    },
  });
}
