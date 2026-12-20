import { When } from '@cucumber/cucumber';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { deleteUser } from '../actions/deleteUser.js';
import { UNKNOWN_USER_ID } from '../data/unknownUserId.js';

When(
  '{string} deletes the account of {string}',
  async function (
    this: E2eWorld,
    name: string,
    otherName: string,
  ): Promise<void> {
    await deleteUser(
      this,
      name,
      this.resources.require('authentication', otherName).userId,
    );
  },
);

When(
  '{string} deletes an unknown account',
  async function (this: E2eWorld, name: string): Promise<void> {
    await deleteUser(this, name, UNKNOWN_USER_ID);
  },
);
