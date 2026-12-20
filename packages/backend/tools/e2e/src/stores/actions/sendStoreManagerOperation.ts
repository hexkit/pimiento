import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';

export async function sendStoreManagerOperation(
  world: E2eWorld,
  name: string,
  operation: HttpOperation,
  storeId: string,
  userId: string | undefined,
  timeoutMs?: number,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation,
    ...(timeoutMs === undefined ? {} : { timeoutMs }),
    pathParameters: {
      storeId,
      ...(userId === undefined ? {} : { userId }),
    },
  });
}
