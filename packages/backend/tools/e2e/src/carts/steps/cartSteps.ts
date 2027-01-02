import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type Cart,
  type CartItem,
  type CartMoney,
  type CartShippingMethod,
  type CartShippingOption,
  type CartUpdate,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createCart } from '../actions/createCart.js';
import { readCart } from '../actions/readCart.js';
import { sendCartOperation } from '../actions/sendCartOperation.js';
import { waitForCart } from '../actions/waitForCart.js';
import { waitForNoCarts } from '../actions/waitForNoCarts.js';
import { buildCartAddressCreation } from '../calculations/buildCartAddressCreation.js';
import { requireCartItem } from '../calculations/requireCartItem.js';
import {
  addCartItemOperation,
  addCartShippingMethodOperation,
  createCartOperation,
  deleteCartItemOperation,
  deleteCartShippingMethodOperation,
  searchCartShippingOptionsOperation,
  searchCartsOperation,
  updateCartItemOperation,
  updateCartOperation,
} from '../data/cartHttpOperations.js';

const CART_CHANGED_STATUS: number = 204;
const CENTS_DECIMALS: number = 2;
const UNKNOWN_PRODUCT_VARIANT_ID: string =
  '7f000000-0000-4000-8000-000000000000';

function buildCents(currencyCode: string, cents: number): CartMoney {
  return { currencyCode, decimals: CENTS_DECIMALS, value: cents };
}

function requireCartId(world: E2eWorld, ownerName: string): string {
  return world.resources.require('cart', ownerName).id;
}

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

function requireProductVariantId(
  world: E2eWorld,
  productVariantAlias: string,
): string {
  return world.resources.require('productVariant', productVariantAlias).id;
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function readFoundCartIds(world: E2eWorld, name: string): string[] {
  return requireContractBody(
    world.requireResponse(searchCartsOperation, name),
    'CartPage',
  ).items.map((cart: Cart): string => cart.id);
}

function readFoundShippingOptions(
  world: E2eWorld,
  name: string,
): CartShippingOption[] {
  return requireContractBody(
    world.requireResponse(searchCartShippingOptionsOperation, name),
    'CartShippingOptionPage',
  ).items;
}

async function addCartItem(
  world: E2eWorld,
  name: string,
  ownerName: string,
  productVariantId: string,
  quantity: number,
  countryCode?: string,
): Promise<RecordedHttpResponse> {
  return sendCartOperation(world, name, addCartItemOperation, {
    body: {
      productVariantId,
      quantity,
      ...(countryCode === undefined ? {} : { countryCode }),
    },
    pathParameters: { cartId: requireCartId(world, ownerName) },
  });
}

async function chooseShippingOption(
  world: E2eWorld,
  name: string,
  ownerName: string,
  shippingOptionAlias: string,
): Promise<RecordedHttpResponse> {
  return sendCartOperation(world, name, addCartShippingMethodOperation, {
    body: {
      shippingOptionId: world.resources.require(
        'shippingOption',
        shippingOptionAlias,
      ).id,
    },
    pathParameters: { cartId: requireCartId(world, ownerName) },
  });
}

async function updateCart(
  world: E2eWorld,
  name: string,
  ownerName: string,
  cartUpdate: CartUpdate,
): Promise<RecordedHttpResponse> {
  return sendCartOperation(world, name, updateCartOperation, {
    body: cartUpdate,
    pathParameters: { cartId: requireCartId(world, ownerName) },
  });
}

Given(
  '{string} created a cart in the store {string} in the country {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    countryCode: string,
  ): Promise<void> {
    await createCart(this, name, requireStoreId(this, storeAlias), countryCode);
  },
);

When(
  '{string} creates a cart in the store {string} in the country {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    countryCode: string,
  ): Promise<void> {
    await sendCartOperation(this, name, createCartOperation, {
      body: { countryCode, storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates a cart in an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendCartOperation(this, name, createCartOperation, {
      body: { countryCode: 'ES', storeId: UNKNOWN_STORE_ID },
    });
  },
);

Given(
  '{string} added {int} of {string} to the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    quantity: number,
    productVariantAlias: string,
    ownerName: string,
  ): Promise<void> {
    assertStatus(
      await addCartItem(
        this,
        name,
        ownerName,
        requireProductVariantId(this, productVariantAlias),
        quantity,
      ),
      CART_CHANGED_STATUS,
    );
  },
);

When(
  '{string} adds {int} of {string} to the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    quantity: number,
    productVariantAlias: string,
    ownerName: string,
  ): Promise<void> {
    await addCartItem(
      this,
      name,
      ownerName,
      requireProductVariantId(this, productVariantAlias),
      quantity,
    );
  },
);

When(
  '{string} adds {int} of {string} at the prices of {string} to the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    quantity: number,
    productVariantAlias: string,
    countryCode: string,
    ownerName: string,
  ): Promise<void> {
    await addCartItem(
      this,
      name,
      ownerName,
      requireProductVariantId(this, productVariantAlias),
      quantity,
      countryCode,
    );
  },
);

When(
  '{string} adds an unknown product variant to the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
  ): Promise<void> {
    await addCartItem(this, name, ownerName, UNKNOWN_PRODUCT_VARIANT_ID, 1);
  },
);

When(
  '{string} changes the units of {string} in the cart of {string} to {int}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    ownerName: string,
    quantity: number,
  ): Promise<void> {
    const cartItem: CartItem = requireCartItem(
      await readCart(this, ownerName),
      requireProductVariantId(this, productVariantAlias),
    );

    await sendCartOperation(this, name, updateCartItemOperation, {
      body: { quantity },
      pathParameters: {
        cartId: requireCartId(this, ownerName),
        cartItemId: cartItem.id,
      },
    });
  },
);

When(
  '{string} takes {string} out of the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    productVariantAlias: string,
    ownerName: string,
  ): Promise<void> {
    const cartItem: CartItem = requireCartItem(
      await readCart(this, ownerName),
      requireProductVariantId(this, productVariantAlias),
    );

    await sendCartOperation(this, name, deleteCartItemOperation, {
      pathParameters: {
        cartId: requireCartId(this, ownerName),
        cartItemId: cartItem.id,
      },
    });
  },
);

Given(
  '{string} set the shipping address of the cart of {string} in the country {string} and the province {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
    countryCode: string,
    provinceCode: string,
  ): Promise<void> {
    assertStatus(
      await updateCart(this, name, ownerName, {
        shippingAddress: buildCartAddressCreation(countryCode, provinceCode),
      }),
      CART_CHANGED_STATUS,
    );
  },
);

When(
  '{string} sets the shipping address of the cart of {string} in the country {string} and the province {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
    countryCode: string,
    provinceCode: string,
  ): Promise<void> {
    await updateCart(this, name, ownerName, {
      shippingAddress: buildCartAddressCreation(countryCode, provinceCode),
    });
  },
);

When(
  '{string} clears the shipping address of the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
  ): Promise<void> {
    await updateCart(this, name, ownerName, { shippingAddress: null });
  },
);

When(
  '{string} moves the cart of {string} to the country {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
    countryCode: string,
  ): Promise<void> {
    await updateCart(this, name, ownerName, { countryCode });
  },
);

When(
  '{string} sends a completion date for the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
  ): Promise<void> {
    await sendCartOperation(this, name, updateCartOperation, {
      body: { completedAt: new Date().toISOString() },
      pathParameters: { cartId: requireCartId(this, ownerName) },
    });
  },
);

When(
  '{string} lists the shipping options of the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
  ): Promise<void> {
    await sendCartOperation(this, name, searchCartShippingOptionsOperation, {
      pathParameters: { cartId: requireCartId(this, ownerName) },
    });
  },
);

Given(
  '{string} chose the shipping option {string} for the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    ownerName: string,
  ): Promise<void> {
    assertStatus(
      await chooseShippingOption(this, name, ownerName, shippingOptionAlias),
      CART_CHANGED_STATUS,
    );
  },
);

When(
  '{string} chooses the shipping option {string} for the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    ownerName: string,
  ): Promise<void> {
    await chooseShippingOption(this, name, ownerName, shippingOptionAlias);
  },
);

When(
  '{string} removes the shipping method {string} from the cart of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingMethodName: string,
    ownerName: string,
  ): Promise<void> {
    const cart: Cart = await readCart(this, ownerName);
    const shippingMethod: CartShippingMethod | undefined =
      cart.shippingMethods.find(
        (cartShippingMethod: CartShippingMethod): boolean =>
          cartShippingMethod.name === shippingMethodName,
      );

    assert.ok(
      shippingMethod,
      `The cart has no shipping method "${shippingMethodName}"`,
    );

    await sendCartOperation(this, name, deleteCartShippingMethodOperation, {
      pathParameters: {
        cartId: cart.id,
        cartShippingMethodId: shippingMethod.id,
      },
    });
  },
);

When(
  '{string} lists the open carts in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendCartOperation(this, name, searchCartsOperation, {
      query: {
        isCompleted: 'false',
        storeIds: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} lists the completed carts',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendCartOperation(this, name, searchCartsOperation, {
      query: { isCompleted: 'true' },
    });
  },
);

When(
  '{string} lists the carts',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendCartOperation(this, name, searchCartsOperation, {});
  },
);

When(
  '{string} lists the carts {int} at a time',
  async function (
    this: E2eWorld,
    name: string,
    pageSize: number,
  ): Promise<void> {
    await sendCartOperation(this, name, searchCartsOperation, {
      query: { pageSize: pageSize.toString() },
    });
  },
);

When(
  '{string} reads the cart of {string} by its identifier',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
  ): Promise<void> {
    await sendCartOperation(this, name, searchCartsOperation, {
      query: { ids: requireCartId(this, ownerName) },
    });
  },
);

Then(
  'the cart search of {string} finds only their cart',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(readFoundCartIds(this, name), [requireCartId(this, name)]);
  },
);

Then(
  'the cart search of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(readFoundCartIds(this, name), []);
  },
);

Then(
  '{string} soon has no carts',
  async function (this: E2eWorld, name: string): Promise<void> {
    await waitForNoCarts(this, name);
  },
);

Then(
  'the created cart of {string} is empty and in {string}',
  function (this: E2eWorld, name: string, currencyAlias: string): void {
    const cart: Cart = requireContractBody(
      this.requireResponse(createCartOperation, name),
      'Cart',
    );

    assert.equal(cart.currency?.code, requireCurrencyCode(this, currencyAlias));
    assert.deepEqual(cart.items, []);
    assert.deepEqual(cart.issues, ['no-items']);
  },
);

Then(
  'the cart of {string} has {int} of {string} at {int} cents of {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    quantity: number,
    productVariantAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    const cartItem: CartItem = requireCartItem(
      await readCart(this, ownerName),
      requireProductVariantId(this, productVariantAlias),
    );

    assert.equal(cartItem.quantity, quantity);
    assert.deepEqual(
      cartItem.unitPrice,
      buildCents(requireCurrencyCode(this, currencyAlias), cents),
    );
  },
);

Then(
  'the cart of {string} costs {int} cents of {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readCart(this, ownerName)).total,
      buildCents(requireCurrencyCode(this, currencyAlias), cents),
    );
  },
);

Then(
  'the cart of {string} has no known total',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    assert.equal((await readCart(this, ownerName)).total, null);
  },
);

Then(
  'the cart of {string} has no items',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    assert.deepEqual((await readCart(this, ownerName)).items, []);
  },
);

Then(
  'the cart of {string} has no shipping methods',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    assert.deepEqual((await readCart(this, ownerName)).shippingMethods, []);
  },
);

Then(
  'the cart of {string} has only the shipping method {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    shippingMethodName: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readCart(this, ownerName)).shippingMethods.map(
        (shippingMethod: CartShippingMethod): string => shippingMethod.name,
      ),
      [shippingMethodName],
    );
  },
);

Then(
  'the cart of {string} has the issue {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    issue: string,
  ): Promise<void> {
    assert.deepEqual((await readCart(this, ownerName)).issues, [issue]);
  },
);

Then(
  '{string} in the cart of {string} soon has only the issue {string}',
  async function (
    this: E2eWorld,
    productVariantAlias: string,
    ownerName: string,
    issue: string,
  ): Promise<void> {
    await waitForCart(
      this,
      ownerName,
      (cart: Cart): unknown =>
        requireCartItem(
          cart,
          requireProductVariantId(this, productVariantAlias),
        ).issues,
      [issue],
    );
  },
);

Then(
  'the shipping method {string} in the cart of {string} soon has only the issue {string}',
  async function (
    this: E2eWorld,
    shippingMethodName: string,
    ownerName: string,
    issue: string,
  ): Promise<void> {
    await waitForCart(
      this,
      ownerName,
      (cart: Cart): unknown =>
        cart.shippingMethods.map(
          ({ issues, name }: CartShippingMethod): unknown => ({ issues, name }),
        ),
      [{ issues: [issue], name: shippingMethodName }],
    );
  },
);

Then(
  'the cart of {string} has no currency',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    assert.equal((await readCart(this, ownerName)).currency, null);
  },
);

Then(
  'the cart of {string} is in {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    currencyAlias: string,
  ): Promise<void> {
    assert.equal(
      (await readCart(this, ownerName)).currency?.code,
      requireCurrencyCode(this, currencyAlias),
    );
  },
);

Then(
  'the cart of {string} names the store {string}',
  async function (
    this: E2eWorld,
    ownerName: string,
    storeAlias: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readCart(this, ownerName)).store,
      this.resources.require('store', storeAlias),
    );
  },
);

Then(
  'the cart of {string} is open and has no issues',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    const cart: Cart = await readCart(this, ownerName);

    assert.equal(cart.completedAt, null);
    assert.deepEqual(
      [
        cart.issues,
        ...cart.items.map((item: CartItem): unknown => item.issues),
        ...cart.shippingMethods.map(
          (shippingMethod: CartShippingMethod): unknown =>
            shippingMethod.issues,
        ),
      ].flat(),
      [],
    );
  },
);

Then(
  'the cart shipping option search of {string} finds only {string} for {int} cents of {string}',
  function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    cents: number,
    currencyAlias: string,
  ): void {
    assert.deepEqual(
      readFoundShippingOptions(this, name).map(
        ({ amount, id }: CartShippingOption): unknown => ({ amount, id }),
      ),
      [
        {
          amount: buildCents(requireCurrencyCode(this, currencyAlias), cents),
          id: this.resources.require('shippingOption', shippingOptionAlias).id,
        },
      ],
    );
  },
);

Then(
  'the cart shipping option search of {string} finds nothing',
  function (this: E2eWorld, name: string): void {
    assert.deepEqual(readFoundShippingOptions(this, name), []);
  },
);
