import { type Authentication } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { signInWithPasswordOperation } from '../data/userHttpOperations.js';

const SIGNED_IN_STATUS: number = 200;

export async function signInWithPassword(
  world: E2eWorld,
  name: string,
  password: string,
): Promise<RecordedHttpResponse> {
  const response: RecordedHttpResponse = await world.send(name, {
    body: { email: world.requireShopper(name).email, password },
    operation: signInWithPasswordOperation,
  });

  if (response.status === SIGNED_IN_STATUS) {
    const authentication: Authentication = requireContractBody(
      response,
      'Authentication',
    );

    world.resources.record('authentication', name, {
      accessToken: authentication.accessToken,
      userId: authentication.user.id,
    });
  }

  return response;
}
