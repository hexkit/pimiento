import { type PasswordResetRequest } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { passwordResetRequestOperation } from '../data/userHttpOperations.js';

export async function requestPasswordReset(
  world: E2eWorld,
  name: string,
): Promise<RecordedHttpResponse> {
  const passwordResetRequest: PasswordResetRequest = {
    email: world.requireShopper(name).email,
  };

  return world.send(name, {
    body: passwordResetRequest,
    operation: passwordResetRequestOperation,
  });
}
