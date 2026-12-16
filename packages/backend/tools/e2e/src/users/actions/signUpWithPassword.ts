import { type PasswordCredentials } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { signUpWithPasswordOperation } from '../data/userHttpOperations.js';

export async function signUpWithPassword(
  world: E2eWorld,
  name: string,
  credentials: PasswordCredentials,
): Promise<RecordedHttpResponse> {
  return world.send(name, {
    body: credentials,
    operation: signUpWithPasswordOperation,
  });
}
