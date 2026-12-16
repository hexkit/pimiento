import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioShopper } from '../models/ScenarioShopper.js';
import { findOrRecordShopper } from './findOrRecordShopper.js';
import { receiveAccountMail } from './receiveAccountMail.js';
import { signUpWithPassword } from './signUpWithPassword.js';
import { verifyEmail } from './verifyEmail.js';

const SIGNED_UP_STATUS: number = 201;
const EMAIL_VERIFIED_STATUS: number = 204;

export async function signUpVerifiedShopper(
  world: E2eWorld,
  name: string,
  password: string,
): Promise<void> {
  const shopper: ScenarioShopper = findOrRecordShopper(world, name);

  assertStatus(
    await signUpWithPassword(world, name, { email: shopper.email, password }),
    SIGNED_UP_STATUS,
  );
  await receiveAccountMail(world, name, 'emailVerificationMail');
  assertStatus(await verifyEmail(world, name), EMAIL_VERIFIED_STATUS);
}
