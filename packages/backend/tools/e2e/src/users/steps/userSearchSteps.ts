import { When } from '@cucumber/cucumber';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchUsers } from '../actions/searchUsers.js';

When(
  '{string} searches users by email {string}',
  async function (
    this: E2eWorld,
    name: string,
    emailLike: string,
  ): Promise<void> {
    await searchUsers(this, name, emailLike);
  },
);
