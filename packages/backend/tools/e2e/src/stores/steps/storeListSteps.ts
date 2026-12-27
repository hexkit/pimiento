import assert from 'node:assert/strict';

import { Then, When } from '@cucumber/cucumber';
import { type Store, type StorePage } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { isStoreListed } from '../actions/isStoreListed.js';
import { searchStores } from '../actions/searchStores.js';
import { searchStoresOperation } from '../data/storeHttpOperations.js';

const FIRST_PAGE: number = 1;
const DEFAULT_PAGE_SIZE: number = 10;
const NAME_PART_START: number = 1;

When(
  '{string} lists the stores',
  async function (this: E2eWorld, name: string): Promise<void> {
    await searchStores(this, name, {
      page: FIRST_PAGE.toString(),
      pageSize: DEFAULT_PAGE_SIZE.toString(),
    });
  },
);

When(
  '{string} searches the stores by part of the name of {string} in upper case',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    const storeName: string = this.resources.require('store', storeAlias).name;

    await searchStores(this, name, {
      nameLike: storeName.slice(NAME_PART_START).toUpperCase(),
    });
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

Then(
  'the store list/search of {string} finds only {string}',
  function (this: E2eWorld, name: string, storeAlias: string): void {
    const storePage: StorePage = requireContractBody(
      this.requireResponse(searchStoresOperation, name),
      'StorePage',
    );

    assert.deepEqual(
      storePage.items.map((store: Store): string => store.id),
      [this.resources.require('store', storeAlias).id],
    );
  },
);

Then(
  'the store search of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    const storePage: StorePage = requireContractBody(
      this.requireResponse(searchStoresOperation, name),
      'StorePage',
    );

    assert.deepEqual(storePage.items, []);
  },
);
