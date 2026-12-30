import assert from 'node:assert/strict';

import { defineParameterType, Given, Then, When } from '@cucumber/cucumber';
import { type ProductTag, type ProductType } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductValue } from '../actions/createProductValue.js';
import { readProductValues } from '../actions/readProductValues.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import { searchProductTagsOperation } from '../data/productHttpOperations.js';
import { productValueKindByName } from '../data/productValueKindByName.js';
import { type ProductValueKind } from '../models/ProductValueKind.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { type ScenarioProductValue } from '../models/ScenarioProductValue.js';

defineParameterType({
  name: 'productValueKind',
  regexp: new RegExp(Object.keys(productValueKindByName).join('|')),
  transformer: (name: string): ProductValueKind => {
    const productValueKind: ProductValueKind | undefined =
      productValueKindByName[name];

    if (productValueKind === undefined) {
      throw new Error(`Unknown product value kind "${name}"`);
    }

    return productValueKind;
  },
});

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function requireProductValue(
  world: E2eWorld,
  productValueKind: ProductValueKind,
  productValueAlias: string,
): ScenarioProductValue {
  return world.resources.require(
    productValueKind.resourceKind,
    productValueAlias,
  );
}

function buildPathParameters(
  productValueKind: ProductValueKind,
  productValueId: string,
  storeId: string,
): Record<string, string> {
  return { [productValueKind.idParameter]: productValueId, storeId };
}

function readFoundIds(
  world: E2eWorld,
  name: string,
  productValueKind: ProductValueKind,
): string[] {
  return requireContractBody(
    world.requireResponse(productValueKind.searchOperation, name),
    productValueKind.pageSchemaName,
  ).items.map(
    (productValue: ProductTag | ProductType): string => productValue.id,
  );
}

Given(
  '{string} created the {productValueKind} {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    value: string,
    storeAlias: string,
  ): Promise<void> {
    await createProductValue(
      this,
      name,
      productValueKind,
      value,
      requireStoreId(this, storeAlias),
    );
  },
);

When(
  '{string} creates the {productValueKind} {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    value: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, productValueKind.createOperation, {
      body: { value },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} renames the {productValueKind} {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    productValueAlias: string,
    value: string,
  ): Promise<void> {
    const productValue: ScenarioProductValue = requireProductValue(
      this,
      productValueKind,
      productValueAlias,
    );

    await sendProductOperation(this, name, productValueKind.updateOperation, {
      body: { value },
      pathParameters: buildPathParameters(
        productValueKind,
        productValue.id,
        productValue.storeId,
      ),
    });
  },
);

When(
  '{string} deletes the {productValueKind} {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    productValueAlias: string,
  ): Promise<void> {
    const productValue: ScenarioProductValue = requireProductValue(
      this,
      productValueKind,
      productValueAlias,
    );

    await sendProductOperation(this, name, productValueKind.deleteOperation, {
      pathParameters: buildPathParameters(
        productValueKind,
        productValue.id,
        productValue.storeId,
      ),
    });
  },
);

When(
  '{string} deletes the {productValueKind} {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    productValueAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, productValueKind.deleteOperation, {
      pathParameters: buildPathParameters(
        productValueKind,
        requireProductValue(this, productValueKind, productValueAlias).id,
        requireStoreId(this, storeAlias),
      ),
    });
  },
);

When(
  '{string} searches each {productValueKind} of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    storeAlias: string,
    valueLike: string,
  ): Promise<void> {
    await sendProductOperation(this, name, productValueKind.searchOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { valueLike },
    });
  },
);

When(
  '{string} searches the product tags of the store {string} by the exact value {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    value: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductTagsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { value },
    });
  },
);

When(
  '{string} lists each {productValueKind} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productValueKind: ProductValueKind,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, productValueKind.searchOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} lists each product tag of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = this.resources.require(
      'product',
      productAlias,
    );

    await sendProductOperation(this, name, searchProductTagsOperation, {
      pathParameters: { storeId: product.storeId },
      query: { productIds: product.id },
    });
  },
);

Then(
  'the {productValueKind} search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    productValueKind: ProductValueKind,
    name: string,
    firstProductValueAlias: string,
    secondProductValueAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name, productValueKind), [
      requireProductValue(this, productValueKind, firstProductValueAlias).id,
      requireProductValue(this, productValueKind, secondProductValueAlias).id,
    ]);
  },
);

Then(
  'the {productValueKind} search of {string} finds only {string}',
  function (
    this: E2eWorld,
    productValueKind: ProductValueKind,
    name: string,
    productValueAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name, productValueKind), [
      requireProductValue(this, productValueKind, productValueAlias).id,
    ]);
  },
);

Then(
  'the {productValueKind} {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    productValueKind: ProductValueKind,
    productValueAlias: string,
    value: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductValues(this, name, productValueKind, productValueAlias),
      [value],
    );
  },
);

Then(
  'the {productValueKind} {string} is not found by {string}',
  async function (
    this: E2eWorld,
    productValueKind: ProductValueKind,
    productValueAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductValues(this, name, productValueKind, productValueAlias),
      [],
    );
  },
);
