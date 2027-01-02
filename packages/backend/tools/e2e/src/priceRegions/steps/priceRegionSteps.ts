import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type PriceRegion,
  type PriceRegionCreation,
  type PriceRegionUpdate,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { buildScenarioCurrencyCode } from '../../scenarios/calculations/buildScenarioCurrencyCode.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createPriceRegion } from '../actions/createPriceRegion.js';
import { sendPriceRegionOperation } from '../actions/sendPriceRegionOperation.js';
import {
  createPriceRegionOperation,
  deletePriceRegionOperation,
  searchPriceRegionsOperation,
  updatePriceRegionOperation,
} from '../data/priceRegionHttpOperations.js';
import { type ScenarioPriceRegion } from '../models/ScenarioPriceRegion.js';

const ANY_COUNTRY_CODE: string = 'ES';
const PRICE_REGIONS_FOUND_STATUS: number = 200;

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

function requirePriceRegion(
  world: E2eWorld,
  priceRegionAlias: string,
): ScenarioPriceRegion {
  return world.resources.require('priceRegion', priceRegionAlias);
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function buildPriceRegionCreation(
  world: E2eWorld,
  priceRegionName: string,
  currencyAlias: string,
  firstCountryCode: string,
  secondCountryCode: string,
): PriceRegionCreation {
  return {
    countryCodes: [firstCountryCode, secondCountryCode],
    currencyCode: requireCurrencyCode(world, currencyAlias),
    name: priceRegionName,
    pricesIncludeTax: true,
  };
}

async function sendPriceRegionUpdate(
  world: E2eWorld,
  name: string,
  priceRegionAlias: string,
  storeId: string,
  priceRegionUpdate: PriceRegionUpdate,
): Promise<void> {
  await sendPriceRegionOperation(world, name, updatePriceRegionOperation, {
    body: priceRegionUpdate,
    pathParameters: {
      priceRegionId: requirePriceRegion(world, priceRegionAlias).id,
      storeId,
    },
  });
}

async function readPriceRegions(
  world: E2eWorld,
  name: string,
  priceRegionAlias: string,
): Promise<PriceRegion[]> {
  const priceRegion: ScenarioPriceRegion = requirePriceRegion(
    world,
    priceRegionAlias,
  );

  const response: RecordedHttpResponse = await sendPriceRegionOperation(
    world,
    name,
    searchPriceRegionsOperation,
    {
      pathParameters: { storeId: priceRegion.storeId },
      query: { ids: priceRegion.id },
    },
  );

  assertStatus(response, PRICE_REGIONS_FOUND_STATUS);

  return requireContractBody(response, 'PriceRegionPage').items;
}

Given(
  '{string} created the price region {string} of the store {string} in {string} for the countries {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    storeAlias: string,
    currencyAlias: string,
    firstCountryCode: string,
    secondCountryCode: string,
  ): Promise<void> {
    await createPriceRegion(
      this,
      name,
      priceRegionAlias,
      requireStoreId(this, storeAlias),
      buildPriceRegionCreation(
        this,
        priceRegionAlias,
        currencyAlias,
        firstCountryCode,
        secondCountryCode,
      ),
    );
  },
);

Given(
  '{string} created the price region {string} of the store {string} in {string} for the countries {string} and {string}, with prices without taxes',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    storeAlias: string,
    currencyAlias: string,
    firstCountryCode: string,
    secondCountryCode: string,
  ): Promise<void> {
    await createPriceRegion(
      this,
      name,
      priceRegionAlias,
      requireStoreId(this, storeAlias),
      {
        ...buildPriceRegionCreation(
          this,
          priceRegionAlias,
          currencyAlias,
          firstCountryCode,
          secondCountryCode,
        ),
        pricesIncludeTax: false,
      },
    );
  },
);

When(
  '{string} creates the price region {string} of the store {string} in {string} without saying whether its prices include taxes',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionName: string,
    storeAlias: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, createPriceRegionOperation, {
      body: {
        countryCodes: [ANY_COUNTRY_CODE],
        currencyCode: requireCurrencyCode(this, currencyAlias),
        name: priceRegionName,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} says that the prices of the price region {string} do not include taxes',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
  ): Promise<void> {
    await sendPriceRegionUpdate(
      this,
      name,
      priceRegionAlias,
      requirePriceRegion(this, priceRegionAlias).storeId,
      { pricesIncludeTax: false },
    );
  },
);

When(
  '{string} creates the price region {string} of the store {string} in {string} for the countries {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionName: string,
    storeAlias: string,
    currencyAlias: string,
    firstCountryCode: string,
    secondCountryCode: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, createPriceRegionOperation, {
      body: buildPriceRegionCreation(
        this,
        priceRegionName,
        currencyAlias,
        firstCountryCode,
        secondCountryCode,
      ),
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the price region {string} of the store {string} in {string} without countries',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionName: string,
    storeAlias: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, createPriceRegionOperation, {
      body: {
        countryCodes: [],
        currencyCode: requireCurrencyCode(this, currencyAlias),
        name: priceRegionName,
        pricesIncludeTax: true,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the price region {string} of the store {string} in an unknown currency',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, createPriceRegionOperation, {
      body: {
        countryCodes: [ANY_COUNTRY_CODE],
        currencyCode: buildScenarioCurrencyCode(),
        name: priceRegionName,
        pricesIncludeTax: true,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the price region {string} of an unknown store in {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionName: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, createPriceRegionOperation, {
      body: {
        countryCodes: [ANY_COUNTRY_CODE],
        currencyCode: requireCurrencyCode(this, currencyAlias),
        name: priceRegionName,
        pricesIncludeTax: true,
      },
      pathParameters: { storeId: UNKNOWN_STORE_ID },
    });
  },
);

When(
  '{string} renames the price region {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    newPriceRegionName: string,
  ): Promise<void> {
    await sendPriceRegionUpdate(
      this,
      name,
      priceRegionAlias,
      requirePriceRegion(this, priceRegionAlias).storeId,
      { name: newPriceRegionName },
    );
  },
);

When(
  '{string} moves the price region {string} to the currency {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendPriceRegionUpdate(
      this,
      name,
      priceRegionAlias,
      requirePriceRegion(this, priceRegionAlias).storeId,
      { currencyCode: requireCurrencyCode(this, currencyAlias) },
    );
  },
);

When(
  '{string} sets the countries of the price region {string} to {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    firstCountryCode: string,
    secondCountryCode: string,
  ): Promise<void> {
    await sendPriceRegionUpdate(
      this,
      name,
      priceRegionAlias,
      requirePriceRegion(this, priceRegionAlias).storeId,
      { countryCodes: [firstCountryCode, secondCountryCode] },
    );
  },
);

When(
  '{string} moves the price region {string} to the currency {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    currencyAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendPriceRegionUpdate(
      this,
      name,
      priceRegionAlias,
      requireStoreId(this, storeAlias),
      { currencyCode: requireCurrencyCode(this, currencyAlias) },
    );
  },
);

When(
  '{string} deletes the price region {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
  ): Promise<void> {
    const priceRegion: ScenarioPriceRegion = requirePriceRegion(
      this,
      priceRegionAlias,
    );

    await sendPriceRegionOperation(this, name, deletePriceRegionOperation, {
      pathParameters: {
        priceRegionId: priceRegion.id,
        storeId: priceRegion.storeId,
      },
    });
  },
);

When(
  '{string} deletes the price region {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    priceRegionAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, deletePriceRegionOperation, {
      pathParameters: {
        priceRegionId: requirePriceRegion(this, priceRegionAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} lists the price regions of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendPriceRegionOperation(this, name, searchPriceRegionsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

Then(
  'the price region search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstPriceRegionAlias: string,
    secondPriceRegionAlias: string,
  ): void {
    assert.deepEqual(
      requireContractBody(
        this.requireResponse(searchPriceRegionsOperation, name),
        'PriceRegionPage',
      ).items.map((priceRegion: PriceRegion): string => priceRegion.id),
      [
        requirePriceRegion(this, firstPriceRegionAlias).id,
        requirePriceRegion(this, secondPriceRegionAlias).id,
      ],
    );
  },
);

Then(
  'the price region {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    priceRegionAlias: string,
    priceRegionName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readPriceRegions(this, name, priceRegionAlias)).map(
        (priceRegion: PriceRegion): string => priceRegion.name,
      ),
      [priceRegionName],
    );
  },
);

Then(
  /^the prices of the price region "([^"]*)" (include|do not include) taxes for "([^"]*)"$/,
  async function (
    this: E2eWorld,
    priceRegionAlias: string,
    verb: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readPriceRegions(this, name, priceRegionAlias)).map(
        (priceRegion: PriceRegion): boolean => priceRegion.pricesIncludeTax,
      ),
      [verb === 'include'],
    );
  },
);

Then(
  'the price region {string} is in {string} for {string}',
  async function (
    this: E2eWorld,
    priceRegionAlias: string,
    currencyAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readPriceRegions(this, name, priceRegionAlias)).map(
        (priceRegion: PriceRegion): string => priceRegion.currencyCode,
      ),
      [requireCurrencyCode(this, currencyAlias)],
    );
  },
);

Then(
  'the price region {string} has only the countries {string} and {string} for {string}',
  async function (
    this: E2eWorld,
    priceRegionAlias: string,
    firstCountryCode: string,
    secondCountryCode: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readPriceRegions(this, name, priceRegionAlias)).map(
        (priceRegion: PriceRegion): string[] => priceRegion.countryCodes,
      ),
      [[firstCountryCode, secondCountryCode]],
    );
  },
);

Then(
  'the price region {string} is not found by {string}',
  async function (
    this: E2eWorld,
    priceRegionAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(await readPriceRegions(this, name, priceRegionAlias), []);
  },
);
