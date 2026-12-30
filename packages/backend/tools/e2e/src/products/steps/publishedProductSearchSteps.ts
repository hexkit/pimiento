import { Given, Then, When } from '@cucumber/cucumber';
import {
  type ProductSearch,
  type ProductSearchPriceSort,
} from '@pimiento/backend-http';

import { buildCentsPriceSet } from '../../fulfillment/calculations/buildCentsPriceSet.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createProduct } from '../actions/createProduct.js';
import { createProductVariant } from '../actions/createProductVariant.js';
import { searchPublishedProducts } from '../actions/searchPublishedProducts.js';
import { updateProduct } from '../actions/updateProduct.js';
import { waitForPublishedProducts } from '../actions/waitForPublishedProducts.js';

const CENTS_DECIMALS: number = 2;
const PRODUCT_UPDATED_STATUS: number = 200;

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function buildPriceSearch(
  currencyCode: string,
  minimumCents: number,
  maximumCents: number,
  direction: ProductSearchPriceSort['direction'],
): ProductSearch {
  return {
    priceRange: {
      currencyCode,
      maximum: { decimals: CENTS_DECIMALS, value: maximumCents },
      minimum: { decimals: CENTS_DECIMALS, value: minimumCents },
    },
    sort: { currencyCode, direction, kind: 'price' },
  };
}

Given(
  '{string} sells the product {string} of the store {string} for {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await createProduct(
      this,
      name,
      productAlias,
      requireStoreId(this, storeAlias),
      { title: productAlias },
    );
    await createProductVariant(
      this,
      name,
      productAlias,
      this.resources.require('product', productAlias),
      {
        priceSet: buildCentsPriceSet(
          requireCurrencyCode(this, currencyAlias),
          cents,
        ),
        title: productAlias,
      },
    );
    assertStatus(
      await updateProduct(this, name, productAlias, { status: 'published' }),
      PRODUCT_UPDATED_STATUS,
    );
  },
);

When(
  '{string} searches the published products of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await searchPublishedProducts(this, name, {}, UNKNOWN_STORE_ID);
  },
);

Then(
  '{string} soon finds only {string} in the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
    text: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [productAlias],
      { text },
      requireStoreId(this, storeAlias),
    );
  },
);

Then(
  '{string} soon finds {string} and {string} in the store {string} by {string}, in that order',
  async function (
    this: E2eWorld,
    name: string,
    firstProductAlias: string,
    secondProductAlias: string,
    storeAlias: string,
    text: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [firstProductAlias, secondProductAlias],
      { text },
      requireStoreId(this, storeAlias),
    );
  },
);

Then(
  '{string} soon finds nothing in the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    text: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [],
      { text },
      requireStoreId(this, storeAlias),
    );
  },
);

Then(
  '{string} soon finds {string} and {string} in every store from {int} to {int} cents of {string}, cheapest first',
  async function (
    this: E2eWorld,
    name: string,
    firstProductAlias: string,
    secondProductAlias: string,
    minimumCents: number,
    maximumCents: number,
    currencyAlias: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [firstProductAlias, secondProductAlias],
      buildPriceSearch(
        requireCurrencyCode(this, currencyAlias),
        minimumCents,
        maximumCents,
        'asc',
      ),
    );
  },
);

Then(
  '{string} soon finds {string} and {string} in every store from {int} to {int} cents of {string}, most expensive first',
  async function (
    this: E2eWorld,
    name: string,
    firstProductAlias: string,
    secondProductAlias: string,
    minimumCents: number,
    maximumCents: number,
    currencyAlias: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [firstProductAlias, secondProductAlias],
      buildPriceSearch(
        requireCurrencyCode(this, currencyAlias),
        minimumCents,
        maximumCents,
        'desc',
      ),
    );
  },
);

Then(
  '{string} soon finds only {string} in every store from {int} to {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    minimumCents: number,
    maximumCents: number,
    currencyAlias: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [productAlias],
      buildPriceSearch(
        requireCurrencyCode(this, currencyAlias),
        minimumCents,
        maximumCents,
        'asc',
      ),
    );
  },
);

Then(
  '{string} soon finds nothing in every store from {int} to {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    minimumCents: number,
    maximumCents: number,
    currencyAlias: string,
  ): Promise<void> {
    await waitForPublishedProducts(
      this,
      name,
      [],
      buildPriceSearch(
        requireCurrencyCode(this, currencyAlias),
        minimumCents,
        maximumCents,
        'asc',
      ),
    );
  },
);
