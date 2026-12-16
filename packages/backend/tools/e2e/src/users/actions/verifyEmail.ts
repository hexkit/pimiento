import { type EmailVerification } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { emailVerificationOperation } from '../data/userHttpOperations.js';

export async function verifyEmail(
  world: E2eWorld,
  name: string,
): Promise<RecordedHttpResponse> {
  const emailVerification: EmailVerification = {
    token: world.resources.require('emailVerificationMail', name).token,
  };

  return world.send(name, {
    body: emailVerification,
    operation: emailVerificationOperation,
  });
}
