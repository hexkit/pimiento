import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import { type TaxClass } from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createTaxClass } from '../actions/createTaxClass.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import {
  createTaxClassOperation,
  deleteTaxClassOperation,
  searchTaxClassesOperation,
  updateTaxClassOperation,
} from '../data/taxHttpOperations.js';
import { type ScenarioTaxClass } from '../models/ScenarioTaxClass.js';

const ANY_TAX_CLASS_NAME: string = 'Books';
const TAX_CLASSES_FOUND_STATUS: number = 200;

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function requireTaxClass(
  world: E2eWorld,
  taxClassAlias: string,
): ScenarioTaxClass {
  return world.resources.require('taxClass', taxClassAlias);
}

async function readTaxClasses(
  world: E2eWorld,
  name: string,
  taxClassAlias: string,
): Promise<TaxClass[]> {
  const taxClass: ScenarioTaxClass = requireTaxClass(world, taxClassAlias);

  const response: RecordedHttpResponse = await sendTaxOperation(
    world,
    name,
    searchTaxClassesOperation,
    {
      pathParameters: { storeId: taxClass.storeId },
      query: { ids: taxClass.id },
    },
  );

  assertStatus(response, TAX_CLASSES_FOUND_STATUS);

  return requireContractBody(response, 'TaxClassPage').items;
}

function assertFoundTaxClasses(
  world: E2eWorld,
  name: string,
  taxClassAliases: readonly string[],
): void {
  assert.deepEqual(
    requireContractBody(
      world.requireResponse(searchTaxClassesOperation, name),
      'TaxClassPage',
    ).items.map((taxClass: TaxClass): string => taxClass.id),
    taxClassAliases.map(
      (taxClassAlias: string): string =>
        requireTaxClass(world, taxClassAlias).id,
    ),
  );
}

Given(
  '{string} created the tax class {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxClass(
      this,
      name,
      taxClassAlias,
      requireStoreId(this, storeAlias),
      { name: taxClassAlias },
    );
  },
);

When(
  '{string} creates the tax class {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, createTaxClassOperation, {
      body: { name: taxClassName },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates a tax class of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendTaxOperation(this, name, createTaxClassOperation, {
      body: { name: ANY_TAX_CLASS_NAME },
      pathParameters: { storeId: UNKNOWN_STORE_ID },
    });
  },
);

When(
  '{string} renames the tax class {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassAlias: string,
    newTaxClassName: string,
  ): Promise<void> {
    const taxClass: ScenarioTaxClass = requireTaxClass(this, taxClassAlias);

    await sendTaxOperation(this, name, updateTaxClassOperation, {
      body: { name: newTaxClassName },
      pathParameters: {
        storeId: taxClass.storeId,
        taxClassId: taxClass.id,
      },
    });
  },
);

When(
  '{string} renames the tax class {string} to {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassAlias: string,
    newTaxClassName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, updateTaxClassOperation, {
      body: { name: newTaxClassName },
      pathParameters: {
        storeId: requireStoreId(this, storeAlias),
        taxClassId: requireTaxClass(this, taxClassAlias).id,
      },
    });
  },
);

When(
  '{string} deletes the tax class {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassAlias: string,
  ): Promise<void> {
    const taxClass: ScenarioTaxClass = requireTaxClass(this, taxClassAlias);

    await sendTaxOperation(this, name, deleteTaxClassOperation, {
      pathParameters: {
        storeId: taxClass.storeId,
        taxClassId: taxClass.id,
      },
    });
  },
);

When(
  '{string} deletes the tax class {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxClassAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, deleteTaxClassOperation, {
      pathParameters: {
        storeId: requireStoreId(this, storeAlias),
        taxClassId: requireTaxClass(this, taxClassAlias).id,
      },
    });
  },
);

When(
  '{string} lists the tax classes of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, searchTaxClassesOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} searches the tax classes of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, searchTaxClassesOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { nameLike },
    });
  },
);

Then(
  'the tax class search of {string} finds only {string}',
  function (this: E2eWorld, name: string, taxClassAlias: string): void {
    assertFoundTaxClasses(this, name, [taxClassAlias]);
  },
);

Then(
  'the tax class search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstTaxClassAlias: string,
    secondTaxClassAlias: string,
  ): void {
    assertFoundTaxClasses(this, name, [
      firstTaxClassAlias,
      secondTaxClassAlias,
    ]);
  },
);

Then(
  'the tax class {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    taxClassAlias: string,
    taxClassName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readTaxClasses(this, name, taxClassAlias)).map(
        (taxClass: TaxClass): string => taxClass.name,
      ),
      [taxClassName],
    );
  },
);

Then(
  'the tax class {string} is not found by {string}',
  async function (
    this: E2eWorld,
    taxClassAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(await readTaxClasses(this, name, taxClassAlias), []);
  },
);
