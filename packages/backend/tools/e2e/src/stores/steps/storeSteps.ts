import { Then, When } from '@cucumber/cucumber';

import { assertProblem } from '../../http/assertions/assertProblem.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { sendStoreOperation } from '../actions/sendStoreOperation.js';
import {
  deleteStoreOperation,
  findStoreOperation,
} from '../data/storeHttpOperations.js';
import { UNKNOWN_STORE_ID } from '../data/unknownStoreId.js';

const STORE_FOUND_STATUS: number = 200;
const STORE_NOT_FOUND_STATUS: number = 404;
const STORE_NOT_FOUND_CODE: string = 'store-not-found';

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

When(
  '{string} deletes the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendStoreOperation(
      this,
      name,
      deleteStoreOperation,
      requireStoreId(this, storeAlias),
    );
  },
);

When(
  '{string} deletes an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendStoreOperation(
      this,
      name,
      deleteStoreOperation,
      UNKNOWN_STORE_ID,
    );
  },
);

Then(
  'the store {string} is found by {string}',
  async function (
    this: E2eWorld,
    storeAlias: string,
    name: string,
  ): Promise<void> {
    assertStatus(
      await sendStoreOperation(
        this,
        name,
        findStoreOperation,
        requireStoreId(this, storeAlias),
      ),
      STORE_FOUND_STATUS,
    );
  },
);

Then(
  'the store {string} is not found by {string}',
  async function (
    this: E2eWorld,
    storeAlias: string,
    name: string,
  ): Promise<void> {
    assertProblem(
      await sendStoreOperation(
        this,
        name,
        findStoreOperation,
        requireStoreId(this, storeAlias),
      ),
      STORE_NOT_FOUND_STATUS,
      STORE_NOT_FOUND_CODE,
    );
  },
);
