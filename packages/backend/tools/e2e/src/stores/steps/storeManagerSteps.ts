import { Given, Then, When } from '@cucumber/cucumber';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_USER_ID } from '../../users/data/unknownUserId.js';
import { createStore } from '../actions/createStore.js';
import { sendStoreManagerOperation } from '../actions/sendStoreManagerOperation.js';
import { waitForStoreManagerUserIds } from '../actions/waitForStoreManagerUserIds.js';
import {
  addStoreManagerOperation,
  listStoreManagersOperation,
  removeStoreManagerOperation,
} from '../data/storeHttpOperations.js';

const UNKNOWN_STORE_ID: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const STORE_MANAGER_ADDED_STATUS: number = 204;

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function requireUserId(world: E2eWorld, name: string): string {
  return world.resources.require('authentication', name).userId;
}

Given(
  '{string} created the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await createStore(this, name, storeAlias);
  },
);

When(
  '{string} lists the managers of a store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      listStoreManagersOperation,
      UNKNOWN_STORE_ID,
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
      UNKNOWN_STORE_ID,
      requireUserId(this, name),
    );
  },
);

When(
  '{string} makes {string} a manager of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    managerName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      addStoreManagerOperation,
      requireStoreId(this, storeAlias),
      requireUserId(this, managerName),
    );
  },
);

Given(
  '{string} made {string} a manager of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    managerName: string,
    storeAlias: string,
  ): Promise<void> {
    assertStatus(
      await sendStoreManagerOperation(
        this,
        name,
        addStoreManagerOperation,
        requireStoreId(this, storeAlias),
        requireUserId(this, managerName),
      ),
      STORE_MANAGER_ADDED_STATUS,
    );
  },
);

When(
  '{string} makes an unknown user a manager of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      addStoreManagerOperation,
      requireStoreId(this, storeAlias),
      UNKNOWN_USER_ID,
    );
  },
);

When(
  '{string} makes {string} a manager of an unknown store',
  async function (
    this: E2eWorld,
    name: string,
    managerName: string,
  ): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      addStoreManagerOperation,
      UNKNOWN_STORE_ID,
      requireUserId(this, managerName),
    );
  },
);

When(
  '{string} removes {string} from the managers of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    managerName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendStoreManagerOperation(
      this,
      name,
      removeStoreManagerOperation,
      requireStoreId(this, storeAlias),
      requireUserId(this, managerName),
    );
  },
);

Then(
  'the managers of the store {string} listed by {string} are only {string}',
  async function (
    this: E2eWorld,
    storeAlias: string,
    name: string,
    managerName: string,
  ): Promise<void> {
    await waitForStoreManagerUserIds(this, name, storeAlias, [
      requireUserId(this, managerName),
    ]);
  },
);

Then(
  'the store {string} has no managers listed by {string}',
  async function (
    this: E2eWorld,
    storeAlias: string,
    name: string,
  ): Promise<void> {
    await waitForStoreManagerUserIds(this, name, storeAlias, []);
  },
);
