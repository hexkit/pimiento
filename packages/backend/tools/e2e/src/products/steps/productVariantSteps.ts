import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type ProductVariant,
  type ProductVariantCreation,
  type ProductVariantPrice,
  type ProductVariantUpdate,
} from '@pimiento/backend-http';

import { buildCentsPriceSet } from '../../fulfillment/calculations/buildCentsPriceSet.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { buildScenarioCurrencyCode } from '../../scenarios/calculations/buildScenarioCurrencyCode.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductVariant } from '../actions/createProductVariant.js';
import { readProductVariants } from '../actions/readProductVariants.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import { requireProductOptionValueId } from '../calculations/requireProductOptionValueId.js';
import {
  createProductVariantOperation,
  deleteProductVariantOperation,
  searchProductVariantsOperation,
  updateProductVariantOperation,
} from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { type ScenarioProductVariant } from '../models/ScenarioProductVariant.js';

const ANY_CENTS: number = 1050;
const PRODUCT_VARIANT_UPDATED_STATUS: number = 200;

function requireProduct(
  world: E2eWorld,
  productAlias: string,
): ScenarioProduct {
  return world.resources.require('product', productAlias);
}

function requireProductVariant(
  world: E2eWorld,
  productVariantAlias: string,
): ScenarioProductVariant {
  return world.resources.require('productVariant', productVariantAlias);
}

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

function requireOptionValueId(
  world: E2eWorld,
  productOptionAlias: string,
  value: string,
): string {
  return requireProductOptionValueId(
    world.resources.require('productOption', productOptionAlias).values,
    value,
  );
}

function readFoundIds(world: E2eWorld, name: string): string[] {
  return requireContractBody(
    world.requireResponse(searchProductVariantsOperation, name),
    'ProductVariantPage',
  ).items.map((productVariant: ProductVariant): string => productVariant.id);
}

async function sendProductVariantCreation(
  world: E2eWorld,
  name: string,
  productAlias: string,
  productVariantCreation: ProductVariantCreation,
): Promise<void> {
  const product: ScenarioProduct = requireProduct(world, productAlias);

  await sendProductOperation(world, name, createProductVariantOperation, {
    body: productVariantCreation,
    pathParameters: { productId: product.id, storeId: product.storeId },
  });
}

async function sendProductVariantUpdate(
  world: E2eWorld,
  name: string,
  productVariantAlias: string,
  productVariantUpdate: ProductVariantUpdate,
): Promise<RecordedHttpResponse> {
  const productVariant: ScenarioProductVariant = requireProductVariant(
    world,
    productVariantAlias,
  );

  return sendProductOperation(world, name, updateProductVariantOperation, {
    body: productVariantUpdate,
    pathParameters: {
      productId: productVariant.productId,
      productVariantId: productVariant.id,
      storeId: productVariant.storeId,
    },
  });
}

Given(
  '{string} created the variant {string} of the product {string} with the {string} {string} for {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    productAlias: string,
    productOptionAlias: string,
    value: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await createProductVariant(
      this,
      name,
      productVariantAlias,
      requireProduct(this, productAlias),
      {
        optionValueIds: [requireOptionValueId(this, productOptionAlias, value)],
        priceSet: buildCentsPriceSet(
          requireCurrencyCode(this, currencyAlias),
          cents,
        ),
        title: productVariantAlias,
      },
    );
  },
);

When(
  '{string} creates the variant {string} of the product {string} with the {string} {string} for {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantTitle: string,
    productAlias: string,
    productOptionAlias: string,
    value: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await sendProductVariantCreation(this, name, productAlias, {
      optionValueIds: [requireOptionValueId(this, productOptionAlias, value)],
      priceSet: buildCentsPriceSet(
        requireCurrencyCode(this, currencyAlias),
        cents,
      ),
      title: productVariantTitle,
    });
  },
);

When(
  '{string} creates the variant {string} of the product {string} with the {string} {string} in an unknown currency',
  async function (
    this: E2eWorld,
    name: string,
    productVariantTitle: string,
    productAlias: string,
    productOptionAlias: string,
    value: string,
  ): Promise<void> {
    await sendProductVariantCreation(this, name, productAlias, {
      optionValueIds: [requireOptionValueId(this, productOptionAlias, value)],
      priceSet: buildCentsPriceSet(buildScenarioCurrencyCode(), ANY_CENTS),
      title: productVariantTitle,
    });
  },
);

When(
  '{string} creates the variant {string} of the product {string} without option values',
  async function (
    this: E2eWorld,
    name: string,
    productVariantTitle: string,
    productAlias: string,
  ): Promise<void> {
    await sendProductVariantCreation(this, name, productAlias, {
      priceSet: { prices: [] },
      title: productVariantTitle,
    });
  },
);

Given(
  '{string} gave the variant {string} the stock code {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    sku: string,
  ): Promise<void> {
    assertStatus(
      await sendProductVariantUpdate(this, name, productVariantAlias, { sku }),
      PRODUCT_VARIANT_UPDATED_STATUS,
    );
  },
);

When(
  '{string} gives the variant {string} the stock code {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    sku: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, { sku });
  },
);

When(
  '{string} clears the stock code of the variant {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, {
      sku: null,
    });
  },
);

When(
  '{string} renames the variant {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    newTitle: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, {
      title: newTitle,
    });
  },
);

When(
  '{string} prices the variant {string} at {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, {
      priceSet: buildCentsPriceSet(
        requireCurrencyCode(this, currencyAlias),
        cents,
      ),
    });
  },
);

When(
  '{string} changes the variant {string} to the {string} {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    productOptionAlias: string,
    value: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, {
      optionValueIds: [requireOptionValueId(this, productOptionAlias, value)],
    });
  },
);

When(
  '{string} removes the option values of the variant {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
  ): Promise<void> {
    await sendProductVariantUpdate(this, name, productVariantAlias, {
      optionValueIds: [],
    });
  },
);

When(
  '{string} deletes the variant {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
  ): Promise<void> {
    const productVariant: ScenarioProductVariant = requireProductVariant(
      this,
      productVariantAlias,
    );

    await sendProductOperation(this, name, deleteProductVariantOperation, {
      pathParameters: {
        productId: productVariant.productId,
        productVariantId: productVariant.id,
        storeId: productVariant.storeId,
      },
    });
  },
);

When(
  '{string} deletes the variant {string} through the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = requireProduct(this, productAlias);

    await sendProductOperation(this, name, deleteProductVariantOperation, {
      pathParameters: {
        productId: product.id,
        productVariantId: requireProductVariant(this, productVariantAlias).id,
        storeId: product.storeId,
      },
    });
  },
);

When(
  '{string} lists the variants of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = requireProduct(this, productAlias);

    await sendProductOperation(this, name, searchProductVariantsOperation, {
      pathParameters: { productId: product.id, storeId: product.storeId },
    });
  },
);

When(
  '{string} lists the variants of the product {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductVariantsOperation, {
      pathParameters: {
        productId: requireProduct(this, productAlias).id,
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

Then(
  'the product variant search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstProductVariantAlias: string,
    secondProductVariantAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductVariant(this, firstProductVariantAlias).id,
      requireProductVariant(this, secondProductVariantAlias).id,
    ]);
  },
);

Then(
  'the product variant search of {string} finds only {string}',
  function (this: E2eWorld, name: string, productVariantAlias: string): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductVariant(this, productVariantAlias).id,
    ]);
  },
);

Then(
  'the product variant search of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(readFoundIds(this, name), []);
  },
);

Then(
  'the variant {string} is titled {string} for {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    title: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductVariants(this, name, productVariantAlias)).map(
        (productVariant: ProductVariant): string => productVariant.title,
      ),
      [title],
    );
  },
);

Then(
  'the variant {string} costs only {int} cents of {string} for {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    cents: number,
    currencyAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductVariants(this, name, productVariantAlias)).map(
        (productVariant: ProductVariant): ProductVariantPrice[] =>
          productVariant.priceSet.prices,
      ),
      [
        buildCentsPriceSet(requireCurrencyCode(this, currencyAlias), cents)
          .prices,
      ],
    );
  },
);

Then(
  'the variant {string} has the {string} {string} for {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    productOptionAlias: string,
    value: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductVariants(this, name, productVariantAlias)).map(
        (productVariant: ProductVariant): string[] =>
          productVariant.optionValueIds,
      ),
      [[requireOptionValueId(this, productOptionAlias, value)]],
    );
  },
);

Then(
  'the variant {string} has no stock code for {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductVariants(this, name, productVariantAlias)).map(
        (productVariant: ProductVariant): string | null => productVariant.sku,
      ),
      [null],
    );
  },
);

Then(
  'the variant {string} is not found by {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductVariants(this, name, productVariantAlias),
      [],
    );
  },
);
