import { type PasswordReset } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { passwordResetOperation } from '../data/userHttpOperations.js';

export async function resetPassword(
  world: E2eWorld,
  name: string,
  password: string,
): Promise<RecordedHttpResponse> {
  const passwordReset: PasswordReset = {
    password,
    token: world.resources.require('passwordResetMail', name).token,
  };

  return world.send(name, {
    body: passwordReset,
    operation: passwordResetOperation,
  });
}
