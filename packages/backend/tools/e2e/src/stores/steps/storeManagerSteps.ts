import { When } from '@cucumber/cucumber';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { sendStoreManagerOperation } from '../actions/sendStoreManagerOperation.js';
import {
  addStoreManagerOperation,
  listStoreManagersOperation,
} from '../data/storeHttpOperations.js';

When(
  '{string} lists the managers of a store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      listStoreManagersOperation,
      undefined,
    );
  },
);

When(
  '{string} makes themselves a manager of a store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      addStoreManagerOperation,
      this.resources.require('authentication', name).userId,
    );
  },
);
