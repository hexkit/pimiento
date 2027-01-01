import assert from 'node:assert/strict';

import { Then, When } from '@cucumber/cucumber';
import { type StoreCountry } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { sendPriceRegionOperation } from '../actions/sendPriceRegionOperation.js';
import { readStoreCountriesOperation } from '../data/priceRegionHttpOperations.js';

function requireStoreCountries(world: E2eWorld, name: string): StoreCountry[] {
  return requireContractBody(
    world.requireResponse(readStoreCountriesOperation, name),
    'StoreCountryPage',
  ).items;
}

When(
  '{string} reads the countries of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, readStoreCountriesOperation, {
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

When(
  '{string} reads the countries of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendPriceRegionOperation(this, name, readStoreCountriesOperation, {
      pathParameters: { storeId: UNKNOWN_STORE_ID },
    });
  },
);

Then(
  'the store country read of {string} finds {int} countries',
  function (this: E2eWorld, name: string, count: number): void {
    assert.equal(requireStoreCountries(this, name).length, count);
  },
);

Then(
  'the store country read of {string} finds {string} in {string}',
  function (
    this: E2eWorld,
    name: string,
    countryCode: string,
    currencyAlias: string,
  ): void {
    assert.equal(
      requireStoreCountries(this, name).find(
        (storeCountry: StoreCountry): boolean =>
          storeCountry.countryCode === countryCode,
      )?.currency.code,
      this.resources.require('currency', currencyAlias).code,
    );
  },
);
