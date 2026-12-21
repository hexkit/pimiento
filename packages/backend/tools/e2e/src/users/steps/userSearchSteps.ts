import assert from 'node:assert/strict';

import { Then, When } from '@cucumber/cucumber';
import { type User, type UserPage } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchUsers } from '../actions/searchUsers.js';
import { searchUsersOperation } from '../data/userHttpOperations.js';

function requireUserId(world: E2eWorld, name: string): string {
  return world.resources.require('authentication', name).userId;
}

When(
  '{string} searches users by email {string}',
  async function (
    this: E2eWorld,
    name: string,
    emailLike: string,
  ): Promise<void> {
    await searchUsers(this, name, { emailLike });
  },
);

When(
  '{string} searches users by the identifiers of {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    firstUserName: string,
    secondUserName: string,
  ): Promise<void> {
    await searchUsers(this, name, {
      ids: [
        requireUserId(this, firstUserName),
        requireUserId(this, secondUserName),
      ],
    });
  },
);

Then(
  'the user search of {string} finds only {string} and {string}',
  function (
    this: E2eWorld,
    name: string,
    firstUserName: string,
    secondUserName: string,
  ): void {
    const userPage: UserPage = requireContractBody(
      this.requireResponse(searchUsersOperation, name),
      'UserPage',
    );

    assert.deepEqual(
      userPage.items.map((user: User): string => user.id).sort(),
      [
        requireUserId(this, firstUserName),
        requireUserId(this, secondUserName),
      ].sort(),
    );
  },
);
