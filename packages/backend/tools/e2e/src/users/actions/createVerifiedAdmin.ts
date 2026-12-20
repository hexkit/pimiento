import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioShopper } from '../models/ScenarioShopper.js';
import { findOrRecordShopper } from './findOrRecordShopper.js';
import { receiveAccountMail } from './receiveAccountMail.js';
import { verifyEmail } from './verifyEmail.js';

const EMAIL_VERIFIED_STATUS: number = 204;

export async function createVerifiedAdmin(
  world: E2eWorld,
  name: string,
  password: string,
): Promise<void> {
  const admin: ScenarioShopper = findOrRecordShopper(world, name);

  await world.createAdmin(admin.email, password);

  await receiveAccountMail(world, name, 'emailVerificationMail');
  assertStatus(await verifyEmail(world, name), EMAIL_VERIFIED_STATUS);
}
