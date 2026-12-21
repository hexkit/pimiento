import assert from 'node:assert/strict';

import { Then, When } from '@cucumber/cucumber';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { isStoreListed } from '../actions/isStoreListed.js';
import { searchStores } from '../actions/searchStores.js';

const FIRST_PAGE: number = 1;
const DEFAULT_PAGE_SIZE: number = 10;

When(
  '{string} lists the stores',
  async function (this: E2eWorld, name: string): Promise<void> {
    await searchStores(this, name, FIRST_PAGE, DEFAULT_PAGE_SIZE);
  },
);

Then(
  'the store {string} is listed to {string}',
  async function (
    this: E2eWorld,
    storeAlias: string,
    name: string,
  ): Promise<void> {
    assert.ok(
      await isStoreListed(
        this,
        name,
        this.resources.require('store', storeAlias).id,
      ),
      `The store "${storeAlias}" is not listed to "${name}"`,
    );
  },
);
