import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type Product,
  type ProductOption,
  type ProductOptionSelection,
  type ProductOptionUpdate,
  type ProductOptionValue,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProduct } from '../actions/createProduct.js';
import { createProductOption } from '../actions/createProductOption.js';
import { readProductOptions } from '../actions/readProductOptions.js';
import { readProducts } from '../actions/readProducts.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import { requireProductOptionValueId } from '../calculations/requireProductOptionValueId.js';
import {
  createProductOptionOperation,
  deleteProductOptionOperation,
  searchProductOptionsOperation,
  updateProductOptionOperation,
} from '../data/productHttpOperations.js';
import { type ScenarioProductOption } from '../models/ScenarioProductOption.js';

const PRODUCT_OPTIONS_FOUND_STATUS: number = 200;

function requireProductOption(
  world: E2eWorld,
  productOptionAlias: string,
): ScenarioProductOption {
  return world.resources.require('productOption', productOptionAlias);
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function readFoundIds(world: E2eWorld, name: string): string[] {
  return requireContractBody(
    world.requireResponse(searchProductOptionsOperation, name),
    'ProductOptionPage',
  ).items.map((productOption: ProductOption): string => productOption.id);
}

async function sendProductOptionUpdate(
  world: E2eWorld,
  name: string,
  productOptionAlias: string,
  productOptionUpdate: ProductOptionUpdate,
): Promise<void> {
  const productOption: ScenarioProductOption = requireProductOption(
    world,
    productOptionAlias,
  );

  await sendProductOperation(world, name, updateProductOptionOperation, {
    body: productOptionUpdate,
    pathParameters: {
      productOptionId: productOption.id,
      storeId: productOption.storeId,
    },
  });
}

async function requireOnlyProductOptionId(
  world: E2eWorld,
  name: string,
  productAlias: string,
): Promise<string> {
  const optionIds: string[] = (
    await readProducts(world, name, productAlias)
  ).flatMap((product: Product): string[] =>
    product.options.map(
      (option: ProductOptionSelection): string => option.optionId,
    ),
  );
  const [optionId, ...otherOptionIds]: string[] = optionIds;

  if (optionId === undefined || otherOptionIds.length > 0) {
    throw new Error(
      `The product "${productAlias}" has ${optionIds.length.toString()} options instead of one`,
    );
  }

  return optionId;
}

Given(
  '{string} created the product option {string} of the store {string} with the values {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    productOptionAlias: string,
    storeAlias: string,
    firstValue: string,
    secondValue: string,
  ): Promise<void> {
    await createProductOption(
      this,
      name,
      productOptionAlias,
      requireStoreId(this, storeAlias),
      { title: productOptionAlias, values: [firstValue, secondValue] },
    );
  },
);

When(
  '{string} creates the product option {string} of the store {string} with the values {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    productOptionTitle: string,
    storeAlias: string,
    firstValue: string,
    secondValue: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOptionOperation, {
      body: { title: productOptionTitle, values: [firstValue, secondValue] },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

Given(
  '{string} created the product {string} of the store {string} with its own option {string} of the values {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
    productOptionTitle: string,
    firstValue: string,
    secondValue: string,
  ): Promise<void> {
    await createProduct(
      this,
      name,
      productAlias,
      requireStoreId(this, storeAlias),
      {
        options: [
          { title: productOptionTitle, values: [firstValue, secondValue] },
        ],
        title: productAlias,
      },
    );
  },
);

When(
  '{string} renames the product option {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productOptionAlias: string,
    newTitle: string,
  ): Promise<void> {
    await sendProductOptionUpdate(this, name, productOptionAlias, {
      title: newTitle,
    });
  },
);

When(
  '{string} keeps only the value {string} of the product option {string} and adds the value {string}',
  async function (
    this: E2eWorld,
    name: string,
    keptValue: string,
    productOptionAlias: string,
    newValue: string,
  ): Promise<void> {
    await sendProductOptionUpdate(this, name, productOptionAlias, {
      values: [
        {
          id: requireProductOptionValueId(
            requireProductOption(this, productOptionAlias).values,
            keptValue,
          ),
          value: keptValue,
        },
        { value: newValue },
      ],
    });
  },
);

When(
  '{string} deletes the product option {string}',
  async function (
    this: E2eWorld,
    name: string,
    productOptionAlias: string,
  ): Promise<void> {
    const productOption: ScenarioProductOption = requireProductOption(
      this,
      productOptionAlias,
    );

    await sendProductOperation(this, name, deleteProductOptionOperation, {
      pathParameters: {
        productOptionId: productOption.id,
        storeId: productOption.storeId,
      },
    });
  },
);

When(
  '{string} deletes the product option {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productOptionAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, deleteProductOptionOperation, {
      pathParameters: {
        productOptionId: requireProductOption(this, productOptionAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} lists the product options of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductOptionsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} searches the product options of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    titleLike: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductOptionsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { titleLike },
    });
  },
);

When(
  '{string} lists the product options that the products of the store {string} share',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductOptionsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { isExclusive: 'false' },
    });
  },
);

Then(
  'the product option search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstProductOptionAlias: string,
    secondProductOptionAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductOption(this, firstProductOptionAlias).id,
      requireProductOption(this, secondProductOptionAlias).id,
    ]);
  },
);

Then(
  'the product option search of {string} finds only {string}',
  function (this: E2eWorld, name: string, productOptionAlias: string): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductOption(this, productOptionAlias).id,
    ]);
  },
);

Then(
  'the product option {string} is titled {string} for {string}',
  async function (
    this: E2eWorld,
    productOptionAlias: string,
    title: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductOptions(this, name, productOptionAlias)).map(
        (productOption: ProductOption): string => productOption.title,
      ),
      [title],
    );
  },
);

Then(
  'the product option {string} has only the values {string} and {string} for {string}',
  async function (
    this: E2eWorld,
    productOptionAlias: string,
    firstValue: string,
    secondValue: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductOptions(this, name, productOptionAlias)).map(
        (productOption: ProductOption): string[] =>
          productOption.values.map(
            (value: ProductOptionValue): string => value.value,
          ),
      ),
      [[firstValue, secondValue]],
    );
  },
);

Then(
  'the product option {string} is not found by {string}',
  async function (
    this: E2eWorld,
    productOptionAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductOptions(this, name, productOptionAlias),
      [],
    );
  },
);

Then(
  'the product {string} has only its own option {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    productOptionTitle: string,
    name: string,
  ): Promise<void> {
    const optionId: string = await requireOnlyProductOptionId(
      this,
      name,
      productAlias,
    );

    const response: RecordedHttpResponse = await sendProductOperation(
      this,
      name,
      searchProductOptionsOperation,
      {
        pathParameters: {
          storeId: this.resources.require('product', productAlias).storeId,
        },
        query: { ids: optionId, isExclusive: 'true' },
      },
    );

    assertStatus(response, PRODUCT_OPTIONS_FOUND_STATUS);
    assert.deepEqual(
      requireContractBody(response, 'ProductOptionPage').items.map(
        (productOption: ProductOption): string => productOption.title,
      ),
      [productOptionTitle],
    );
  },
);
