import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import { type Currency } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { buildScenarioCurrencyCode } from '../../scenarios/calculations/buildScenarioCurrencyCode.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createCurrency } from '../actions/createCurrency.js';
import { sendCurrencyOperation } from '../actions/sendCurrencyOperation.js';
import { waitForCurrencyDeletion } from '../actions/waitForCurrencyDeletion.js';
import { buildCurrencyCreation } from '../calculations/buildCurrencyCreation.js';
import {
  createCurrencyOperation,
  deleteCurrencyOperation,
  listCurrenciesOperation,
  updateCurrencyOperation,
} from '../data/currencyHttpOperations.js';

const CURRENCIES_FOUND_STATUS: number = 200;

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

async function readCurrencyNames(
  world: E2eWorld,
  name: string,
  currencyAlias: string,
): Promise<string[]> {
  const response: RecordedHttpResponse = await sendCurrencyOperation(
    world,
    name,
    listCurrenciesOperation,
    { query: { codes: requireCurrencyCode(world, currencyAlias) } },
  );

  assertStatus(response, CURRENCIES_FOUND_STATUS);

  return requireContractBody(response, 'CurrencyList').currencies.map(
    (currency: Currency): string => currency.name,
  );
}

Given(
  '{string} created the currency {string}',
  async function (
    this: E2eWorld,
    name: string,
    currencyAlias: string,
  ): Promise<void> {
    await createCurrency(this, name, currencyAlias);
  },
);

When(
  '{string} creates the currency {string}',
  async function (
    this: E2eWorld,
    name: string,
    currencyName: string,
  ): Promise<void> {
    await sendCurrencyOperation(this, name, createCurrencyOperation, {
      body: buildCurrencyCreation(buildScenarioCurrencyCode(), currencyName),
    });
  },
);

When(
  '{string} creates the currency {string} with the code of {string}',
  async function (
    this: E2eWorld,
    name: string,
    currencyName: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendCurrencyOperation(this, name, createCurrencyOperation, {
      body: {
        ...buildCurrencyCreation(buildScenarioCurrencyCode(), currencyName),
        code: requireCurrencyCode(this, currencyAlias),
      },
    });
  },
);

When(
  '{string} renames the currency {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    currencyAlias: string,
    newName: string,
  ): Promise<void> {
    await sendCurrencyOperation(this, name, updateCurrencyOperation, {
      body: { name: newName },
      pathParameters: {
        currencyCode: requireCurrencyCode(this, currencyAlias),
      },
    });
  },
);

When(
  '{string} deletes the currency {string}',
  async function (
    this: E2eWorld,
    name: string,
    currencyAlias: string,
  ): Promise<void> {
    await sendCurrencyOperation(this, name, deleteCurrencyOperation, {
      pathParameters: {
        currencyCode: requireCurrencyCode(this, currencyAlias),
      },
    });
  },
);

When(
  '{string} lists the currencies',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendCurrencyOperation(this, name, listCurrenciesOperation, {});
  },
);

Then(
  'the currency list of {string} includes {string} and {string}',
  function (
    this: E2eWorld,
    name: string,
    firstCurrencyAlias: string,
    secondCurrencyAlias: string,
  ): void {
    const codes: string[] = requireContractBody(
      this.requireResponse(listCurrenciesOperation, name),
      'CurrencyList',
    ).currencies.map((currency: Currency): string => currency.code);

    assert.ok(codes.includes(requireCurrencyCode(this, firstCurrencyAlias)));
    assert.ok(codes.includes(requireCurrencyCode(this, secondCurrencyAlias)));
  },
);

Then(
  'the currency {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    currencyAlias: string,
    expectedName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(await readCurrencyNames(this, name, currencyAlias), [
      expectedName,
    ]);
  },
);

Then(
  'the currency {string} is not found by {string}',
  async function (
    this: E2eWorld,
    currencyAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(await readCurrencyNames(this, name, currencyAlias), []);
  },
);

Then(
  'the currency {string} is soon free for {string} to delete',
  async function (
    this: E2eWorld,
    currencyAlias: string,
    name: string,
  ): Promise<void> {
    await waitForCurrencyDeletion(this, name, currencyAlias);
  },
);
