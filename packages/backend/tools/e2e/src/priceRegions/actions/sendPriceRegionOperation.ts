import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type HttpRequest } from '../../http/models/HttpRequest.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';

export async function sendPriceRegionOperation(
  world: E2eWorld,
  name: string,
  operation: HttpOperation,
  request: Pick<HttpRequest, 'body' | 'pathParameters' | 'query'>,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...request,
    ...(accessToken === undefined ? {} : { accessToken }),
    operation,
  });
}
