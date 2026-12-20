import { When } from '@cucumber/cucumber';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { deleteUser } from '../actions/deleteUser.js';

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
  '{string} deletes an account',
  async function (this: E2eWorld, name: string): Promise<void> {
    await deleteUser(this, name, '6a920dea-cce7-4360-ab93-1dfe2b7477a2');
  },
);
