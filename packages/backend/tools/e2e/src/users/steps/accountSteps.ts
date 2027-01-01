import { defineParameterType, Given, Then } from '@cucumber/cucumber';

import { cartHttpOperationByName } from '../../carts/data/cartHttpOperationByName.js';
import { currencyHttpOperationByName } from '../../currencies/data/currencyHttpOperationByName.js';
import { fulfillmentHttpOperationByName } from '../../fulfillment/data/fulfillmentHttpOperationByName.js';
import { assertProblem } from '../../http/assertions/assertProblem.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { priceRegionHttpOperationByName } from '../../priceRegions/data/priceRegionHttpOperationByName.js';
import { productHttpOperationByName } from '../../products/data/productHttpOperationByName.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { storeHttpOperationByName } from '../../stores/data/storeHttpOperationByName.js';
import { taxHttpOperationByName } from '../../taxes/data/taxHttpOperationByName.js';
import { createVerifiedAdmin } from '../actions/createVerifiedAdmin.js';
import { recordShopperWithoutAccount } from '../actions/recordShopperWithoutAccount.js';
import { signUpVerifiedShopper } from '../actions/signUpVerifiedShopper.js';
import { userHttpOperationByName } from '../data/userHttpOperationByName.js';

const httpOperationByName: Readonly<Record<string, HttpOperation>> = {
  ...cartHttpOperationByName,
  ...currencyHttpOperationByName,
  ...fulfillmentHttpOperationByName,
  ...priceRegionHttpOperationByName,
  ...productHttpOperationByName,
  ...storeHttpOperationByName,
  ...taxHttpOperationByName,
  ...userHttpOperationByName,
};

defineParameterType({
  name: 'operation',
  regexp: new RegExp(
    [...Object.keys(httpOperationByName)]
      .sort(
        (first: string, second: string): number => second.length - first.length,
      )
      .join('|'),
  ),
  transformer: (name: string): HttpOperation => {
    const operation: HttpOperation | undefined = httpOperationByName[name];

    if (operation === undefined) {
      throw new Error(`Unknown operation "${name}"`);
    }

    return operation;
  },
});

Given('{string} has no account', function (this: E2eWorld, name: string): void {
  recordShopperWithoutAccount(this, name);
});

Given(
  '{string} has a verified account with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await signUpVerifiedShopper(this, name, password);
  },
);

Given(
  '{string} is a verified admin with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await createVerifiedAdmin(this, name, password);
  },
);

Then(
  'the {operation} of {string} succeeds with {int}',
  function (
    this: E2eWorld,
    operation: HttpOperation,
    name: string,
    status: number,
  ): void {
    assertStatus(this.requireResponse(operation, name), status);
  },
);

Then(
  'the {operation} of {string} is refused with {int} {string}',
  function (
    this: E2eWorld,
    operation: HttpOperation,
    name: string,
    status: number,
    code: string,
  ): void {
    assertProblem(this.requireResponse(operation, name), status, code);
  },
);
