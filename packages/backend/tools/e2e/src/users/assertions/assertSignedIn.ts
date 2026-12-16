import assert from 'node:assert/strict';

import { type Authentication } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { signInWithPasswordOperation } from '../data/userHttpOperations.js';
import { assertMemberAccount } from './assertMemberAccount.js';

const SIGNED_IN_STATUS: number = 200;

export function assertSignedIn(world: E2eWorld, name: string): void {
  const response: RecordedHttpResponse = world.requireResponse(
    signInWithPasswordOperation,
    name,
  );

  assertStatus(response, SIGNED_IN_STATUS);

  const authentication: Authentication = requireContractBody(
    response,
    'Authentication',
  );

  assert.notEqual(authentication.accessToken, '');
  assert.ok(Date.parse(authentication.expiresAt) > Date.now());
  assertMemberAccount(authentication.user, world.requireShopper(name), true);
}
