import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type FulfillmentPathParameters } from '../models/FulfillmentPathParameters.js';

export async function searchByName(
  world: E2eWorld,
  name: string,
  operation: HttpOperation,
  pathParameters: FulfillmentPathParameters,
  nameLike: string | undefined,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation,
    pathParameters: { ...pathParameters },
    ...(nameLike === undefined ? {} : { query: { nameLike } }),
  });
}
