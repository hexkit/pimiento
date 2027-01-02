import assert from 'node:assert/strict';

import { Given, Then } from '@cucumber/cucumber';
import {
  type Cart,
  type CartAddressCreation,
  type CartMoney,
  type CartTax,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readCart } from '../actions/readCart.js';
import { sendCartOperation } from '../actions/sendCartOperation.js';
import { buildCartAddressCreation } from '../calculations/buildCartAddressCreation.js';
import { updateCartOperation } from '../data/cartHttpOperations.js';

const CART_CHANGED_STATUS: number = 204;
const CENTS_DECIMALS: number = 2;
const PERCENTAGE_DECIMALS: number = 2;

type ExpectedTax = Pick<CartTax, 'amount' | 'isIncluded' | 'name' | 'rate'>;

function buildCents(
  world: E2eWorld,
  currencyAlias: string,
  cents: number,
): CartMoney {
  return {
    currencyCode: world.resources.require('currency', currencyAlias).code,
    decimals: CENTS_DECIMALS,
    value: cents,
  };
}

async function readTaxes(
  world: E2eWorld,
  ownerName: string,
): Promise<ExpectedTax[] | undefined> {
  return (await readCart(world, ownerName)).taxes?.map(
    ({ amount, isIncluded, name, rate }: CartTax): ExpectedTax => ({
      amount,
      isIncluded,
      name,
      rate,
    }),
  );
}

Given(
  '{string} set the shipping address of the cart of {string} in the country {string} and the province {string}, without a postal code',
  async function (
    this: E2eWorld,
    name: string,
    ownerName: string,
    countryCode: string,
    provinceCode: string,
  ): Promise<void> {
    const shippingAddress: CartAddressCreation = {
      ...buildCartAddressCreation(countryCode, provinceCode),
      postalCode: null,
    };

    assertStatus(
      await sendCartOperation(this, name, updateCartOperation, {
        body: { shippingAddress },
        pathParameters: {
          cartId: this.resources.require('cart', ownerName).id,
        },
      }),
      CART_CHANGED_STATUS,
    );
  },
);

Then(
  /^the cart of "([^"]*)" has only the tax "([^"]*)" of (\d+)%, which is (\d+) cents of "([^"]*)" (in|on top of) its prices$/,
  async function (
    this: E2eWorld,
    ownerName: string,
    taxName: string,
    percentage: string,
    cents: string,
    currencyAlias: string,
    preposition: string,
  ): Promise<void> {
    assert.deepEqual(await readTaxes(this, ownerName), [
      {
        amount: buildCents(this, currencyAlias, Number(cents)),
        isIncluded: preposition === 'in',
        name: taxName,
        rate: { decimals: PERCENTAGE_DECIMALS, value: Number(percentage) },
      },
    ]);
  },
);

Then(
  'the cart of {string} has the tax {string} twice: {int} cents of {string} at {int}%, and {int} cents at {int}%',
  async function (
    this: E2eWorld,
    ownerName: string,
    taxName: string,
    firstCents: number,
    currencyAlias: string,
    firstPercentage: number,
    secondCents: number,
    secondPercentage: number,
  ): Promise<void> {
    assert.deepEqual(
      new Set(await readTaxes(this, ownerName)),
      new Set(
        [
          [firstCents, firstPercentage] as const,
          [secondCents, secondPercentage] as const,
        ].map(
          ([cents, percentage]: readonly [number, number]): ExpectedTax => ({
            amount: buildCents(this, currencyAlias, cents),
            isIncluded: true,
            name: taxName,
            rate: { decimals: PERCENTAGE_DECIMALS, value: percentage },
          }),
        ),
      ),
    );
  },
);

Then(
  'the cart of {string} has no taxes',
  async function (this: E2eWorld, ownerName: string): Promise<void> {
    assert.deepEqual(await readTaxes(this, ownerName), []);
  },
);

Then(
  'the cart of {string} has only the issue {string}, and neither taxes nor a total',
  async function (
    this: E2eWorld,
    ownerName: string,
    issue: string,
  ): Promise<void> {
    const { issues, taxes, total }: Cart = await readCart(this, ownerName);

    assert.deepEqual(
      { issues, taxes, total },
      { issues: [issue], taxes: null, total: null },
    );
  },
);
