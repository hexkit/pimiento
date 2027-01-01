import assert from 'node:assert/strict';

import { Then, When } from '@cucumber/cucumber';
import {
  type PublishedProduct,
  type PublishedProductPage,
  type PublishedProductVariant,
  type PublishedProductVariantPage,
  type Store,
} from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import {
  readPublishedProductsOperation,
  readPublishedProductVariantsOperation,
} from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';

const CENTS_DECIMALS: number = 2;

function requirePublishedProductPage(
  world: E2eWorld,
  name: string,
): PublishedProductPage {
  return requireContractBody(
    world.requireResponse(readPublishedProductsOperation, name),
    'PublishedProductPage',
  );
}

function requirePublishedProductVariantPage(
  world: E2eWorld,
  name: string,
): PublishedProductVariantPage {
  return requireContractBody(
    world.requireResponse(readPublishedProductVariantsOperation, name),
    'PublishedProductVariantPage',
  );
}

function assertPublishedProduct(
  world: E2eWorld,
  name: string,
  productAlias: string,
  storeAlias: string,
  isShippable: boolean,
): void {
  assert.deepEqual(
    requirePublishedProductPage(world, name).items.map(
      (
        product: PublishedProduct,
      ): Pick<PublishedProduct, 'id' | 'isShippable'> & { store: Store } => ({
        id: product.id,
        isShippable: product.isShippable,
        store: product.store,
      }),
    ),
    [
      {
        id: world.resources.require('product', productAlias).id,
        isShippable,
        store: world.resources.require('store', storeAlias),
      },
    ],
  );
}

When(
  '{string} reads the published product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = this.resources.require(
      'product',
      productAlias,
    );

    await sendProductOperation(this, name, readPublishedProductsOperation, {
      pathParameters: { storeId: product.storeId },
      query: { ids: product.id },
    });
  },
);

When(
  '{string} reads the published products of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendProductOperation(this, name, readPublishedProductsOperation, {
      pathParameters: { storeId: UNKNOWN_STORE_ID },
    });
  },
);

When(
  '{string} reads page {int} of the variants of the published product {string}',
  async function (
    this: E2eWorld,
    name: string,
    page: number,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = this.resources.require(
      'product',
      productAlias,
    );

    await sendProductOperation(
      this,
      name,
      readPublishedProductVariantsOperation,
      {
        pathParameters: { productId: product.id, storeId: product.storeId },
        query: { page: page.toString() },
      },
    );
  },
);

Then(
  'the published product read of {string} finds {string} of the store {string}, which can be sent',
  function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
  ): void {
    assertPublishedProduct(this, name, productAlias, storeAlias, true);
  },
);

Then(
  'the published product read of {string} finds {string} of the store {string}, which cannot be sent',
  function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
  ): void {
    assertPublishedProduct(this, name, productAlias, storeAlias, false);
  },
);

Then(
  'the published product read of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(requirePublishedProductPage(this, name).items, []);
  },
);

Then(
  'the published product variant read of {string} finds only {string} at {int} cents of {string}',
  function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    cents: number,
    currencyAlias: string,
  ): void {
    assert.deepEqual(
      requirePublishedProductVariantPage(this, name).items.map(
        ({
          id,
          prices,
        }: PublishedProductVariant): Pick<
          PublishedProductVariant,
          'id' | 'prices'
        > => ({ id, prices }),
      ),
      [
        {
          id: this.resources.require('productVariant', productVariantAlias).id,
          prices: [
            {
              currencyCode: this.resources.require('currency', currencyAlias)
                .code,
              decimals: CENTS_DECIMALS,
              value: cents,
            },
          ],
        },
      ],
    );
  },
);

Then(
  'the published product variant read of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(requirePublishedProductVariantPage(this, name).items, []);
  },
);
