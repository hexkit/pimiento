import assert from 'node:assert/strict';

import { type User } from '@pimiento/backend-http';

import { type ScenarioShopper } from '../models/ScenarioShopper.js';

const ADMIN_ROLES: readonly string[] = ['admin', 'member'];

export function assertAdminAccount(user: User, admin: ScenarioShopper): void {
  assert.equal(user.email, admin.email);
  assert.equal(user.emailVerified, true);
  assert.deepEqual(user.roles, ADMIN_ROLES);
}
