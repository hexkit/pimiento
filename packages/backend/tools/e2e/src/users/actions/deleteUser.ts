import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { deleteUserOperation } from '../data/userHttpOperations.js';

export async function deleteUser(
  world: E2eWorld,
  name: string,
  userId: string,
): Promise<RecordedHttpResponse> {
  const accessToken: string | undefined = world.resources.find(
    'authentication',
    name,
  )?.accessToken;

  return world.send(name, {
    ...(accessToken === undefined ? {} : { accessToken }),
    operation: deleteUserOperation,
    pathParameters: {
      userId,
    },
  });
}
