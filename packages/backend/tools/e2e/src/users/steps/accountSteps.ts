import { defineParameterType, Given, Then } from '@cucumber/cucumber';

import { assertProblem } from '../../http/assertions/assertProblem.js';
import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { storeHttpOperationByName } from '../../stores/data/storeHttpOperationByName.js';
import { recordShopperWithoutAccount } from '../actions/recordShopperWithoutAccount.js';
import { signUpVerifiedShopper } from '../actions/signUpVerifiedShopper.js';
import { userHttpOperationByName } from '../data/userHttpOperationByName.js';

const httpOperationByName: Readonly<Record<string, HttpOperation>> = {
  ...storeHttpOperationByName,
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
