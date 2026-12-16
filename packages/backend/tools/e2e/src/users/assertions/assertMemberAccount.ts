import assert from 'node:assert/strict';

import { type User } from '@pimiento/backend-http';

import { type ScenarioShopper } from '../models/ScenarioShopper.js';

export function assertMemberAccount(
  user: User,
  shopper: ScenarioShopper,
  emailVerified: boolean,
): void {
  assert.equal(user.email, shopper.email);
  assert.equal(user.emailVerified, emailVerified);
  assert.deepEqual(user.roles, ['member']);
  assert.equal(user.passwordSet, true);
  assert.deepEqual(user.oauthIdentities, []);
}
