import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createStockLocation } from '../actions/createStockLocation.js';
import { searchByName } from '../actions/searchByName.js';
import { searchWithQuery } from '../actions/searchWithQuery.js';
import { sendFulfillmentOperation } from '../actions/sendFulfillmentOperation.js';
import {
  createStockLocationOperation,
  deleteStockLocationOperation,
  searchStockLocationsOperation,
  updateStockLocationOperation,
} from '../data/fulfillmentHttpOperations.js';
import { STOCK_LOCATION_ADDRESS } from '../data/fulfillmentStockLocationAddress.js';
import { type ScenarioStockLocation } from '../models/ScenarioStockLocation.js';

const STOCK_LOCATIONS_FOUND_STATUS: number = 200;

function requireStockLocation(
  world: E2eWorld,
  stockLocationAlias: string,
): ScenarioStockLocation {
  return world.resources.require('stockLocation', stockLocationAlias);
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function readStockLocations(response: RecordedHttpResponse): StockLocation[] {
  const stockLocationPage: StockLocationPage = requireContractBody(
    response,
    'StockLocationPage',
  );

  return stockLocationPage.items;
}

async function readStockLocationNames(
  world: E2eWorld,
  name: string,
  stockLocationAlias: string,
): Promise<string[]> {
  const stockLocation: ScenarioStockLocation = requireStockLocation(
    world,
    stockLocationAlias,
  );

  const response: RecordedHttpResponse = await searchWithQuery(
    world,
    name,
    searchStockLocationsOperation,
    { storeId: stockLocation.storeId },
    { ids: stockLocation.id },
  );

  assertStatus(response, STOCK_LOCATIONS_FOUND_STATUS);

  return readStockLocations(response).map(
    (foundStockLocation: StockLocation): string => foundStockLocation.name,
  );
}

Given(
  '{string} created the stock location {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createStockLocation(
      this,
      name,
      stockLocationAlias,
      requireStoreId(this, storeAlias),
    );
  },
);

When(
  '{string} creates the stock location {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createStockLocationOperation,
      { storeId: requireStoreId(this, storeAlias) },
      { address: STOCK_LOCATION_ADDRESS, name: stockLocationName },
    );
  },
);

When(
  '{string} creates a stock location of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createStockLocationOperation,
      { storeId: UNKNOWN_STORE_ID },
      { address: STOCK_LOCATION_ADDRESS, name: 'Warehouse' },
    );
  },
);

When(
  '{string} renames the stock location {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
    newName: string,
  ): Promise<void> {
    const stockLocation: ScenarioStockLocation = requireStockLocation(
      this,
      stockLocationAlias,
    );

    await sendFulfillmentOperation(
      this,
      name,
      updateStockLocationOperation,
      {
        stockLocationId: stockLocation.id,
        storeId: stockLocation.storeId,
      },
      { name: newName },
    );
  },
);

When(
  '{string} renames the stock location {string} to {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
    newName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      updateStockLocationOperation,
      {
        stockLocationId: requireStockLocation(this, stockLocationAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
      { name: newName },
    );
  },
);

When(
  '{string} deletes the stock location {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
  ): Promise<void> {
    const stockLocation: ScenarioStockLocation = requireStockLocation(
      this,
      stockLocationAlias,
    );

    await sendFulfillmentOperation(this, name, deleteStockLocationOperation, {
      stockLocationId: stockLocation.id,
      storeId: stockLocation.storeId,
    });
  },
);

When(
  '{string} deletes the stock location {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(this, name, deleteStockLocationOperation, {
      stockLocationId: requireStockLocation(this, stockLocationAlias).id,
      storeId: requireStoreId(this, storeAlias),
    });
  },
);

When(
  '{string} lists the stock locations of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchStockLocationsOperation,
      { storeId: requireStoreId(this, storeAlias) },
      undefined,
    );
  },
);

When(
  '{string} searches the stock locations of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchStockLocationsOperation,
      { storeId: requireStoreId(this, storeAlias) },
      nameLike,
    );
  },
);

When(
  '{string} reads the stock location {string} by its identifier',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
  ): Promise<void> {
    const stockLocation: ScenarioStockLocation = requireStockLocation(
      this,
      stockLocationAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchStockLocationsOperation,
      { storeId: stockLocation.storeId },
      { ids: [stockLocation.id, UNKNOWN_STORE_ID] },
    );
  },
);

Then(
  'the stock location search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstStockLocationAlias: string,
    secondStockLocationAlias: string,
  ): void {
    assert.deepEqual(
      readStockLocations(
        this.requireResponse(searchStockLocationsOperation, name),
      ).map((stockLocation: StockLocation): string => stockLocation.id),
      [
        requireStockLocation(this, firstStockLocationAlias).id,
        requireStockLocation(this, secondStockLocationAlias).id,
      ],
    );
  },
);

Then(
  'the stock location search of {string} finds only {string}',
  function (this: E2eWorld, name: string, stockLocationAlias: string): void {
    assert.deepEqual(
      readStockLocations(
        this.requireResponse(searchStockLocationsOperation, name),
      ).map((stockLocation: StockLocation): string => stockLocation.id),
      [requireStockLocation(this, stockLocationAlias).id],
    );
  },
);

Then(
  'the stock location {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    stockLocationAlias: string,
    expectedName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readStockLocationNames(this, name, stockLocationAlias),
      [expectedName],
    );
  },
);

Then(
  'the stock location {string} is not found by {string}',
  async function (
    this: E2eWorld,
    stockLocationAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readStockLocationNames(this, name, stockLocationAlias),
      [],
    );
  },
);

When(
  '{string} creates the stock location {string} of the store {string} in the country {string} without a province',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationName: string,
    storeAlias: string,
    countryCode: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createStockLocationOperation,
      { storeId: requireStoreId(this, storeAlias) },
      {
        address: { address1: 'Main street 1', countryCode },
        name: stockLocationName,
      },
    );
  },
);

When(
  '{string} moves the stock location {string} to {string} in the country {string}',
  async function (
    this: E2eWorld,
    name: string,
    stockLocationAlias: string,
    address1: string,
    countryCode: string,
  ): Promise<void> {
    const stockLocation: ScenarioStockLocation = requireStockLocation(
      this,
      stockLocationAlias,
    );

    await sendFulfillmentOperation(
      this,
      name,
      updateStockLocationOperation,
      { stockLocationId: stockLocation.id, storeId: stockLocation.storeId },
      { address: { address1, countryCode } },
    );
  },
);

Then(
  'the stock location update of {string} answers {string} in the country {string}, and nothing else of the address',
  function (
    this: E2eWorld,
    name: string,
    address1: string,
    countryCode: string,
  ): void {
    const stockLocation: StockLocation = requireContractBody(
      this.requireResponse(updateStockLocationOperation, name),
      'StockLocation',
    );

    assert.deepEqual(stockLocation.address, {
      address1,
      address2: null,
      city: null,
      company: null,
      countryCode,
      phone: null,
      postalCode: null,
      provinceCode: null,
    });
  },
);
