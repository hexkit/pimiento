import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { signOutOperation } from '../data/userHttpOperations.js';

export async function signOut(
  world: E2eWorld,
  name: string,
): Promise<RecordedHttpResponse> {
  return world.send(name, {
    accessToken: world.resources.require('authentication', name).accessToken,
    operation: signOutOperation,
  });
}
