import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import { type TaxRequirementStep } from '@pimiento/backend-http';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxItem } from '../actions/createTaxItem.js';
import { readTaxItems } from '../actions/readTaxItems.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import { updateTaxItem } from '../actions/updateTaxItem.js';
import { taxRequirementKind } from '../data/taxItemKinds.js';

function buildTaxRequirementStep(name: string): TaxRequirementStep {
  return { actor: 'buyer', instructions: null, name };
}

Given(
  '{string} created the tax requirement {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRequirementAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxItem(
      this,
      name,
      taxRequirementKind,
      taxRequirementAlias,
      this.resources.require('store', storeAlias).id,
      { name: taxRequirementAlias, scope: 'order', steps: [] },
    );
  },
);

When(
  '{string} creates the tax requirement {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRequirementAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxRequirementKind.createOperation, {
      body: { name: taxRequirementAlias, scope: 'order', steps: [] },
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

Given(
  '{string} created the tax requirement {string} with the steps {string} and {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRequirementAlias: string,
    firstStepName: string,
    secondStepName: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxItem(
      this,
      name,
      taxRequirementKind,
      taxRequirementAlias,
      this.resources.require('store', storeAlias).id,
      {
        name: taxRequirementAlias,
        scope: 'order',
        steps: [firstStepName, secondStepName].map(buildTaxRequirementStep),
      },
    );
  },
);

When(
  '{string} creates the tax requirement {string} with the steps {string} and {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRequirementAlias: string,
    firstStepName: string,
    secondStepName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxRequirementKind.createOperation, {
      body: {
        name: taxRequirementAlias,
        scope: 'order',
        steps: [firstStepName, secondStepName].map(buildTaxRequirementStep),
      },
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

When(
  '{string} changes the steps of the tax requirement {string} to {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRequirementAlias: string,
    firstStepName: string,
    secondStepName: string,
  ): Promise<void> {
    await updateTaxItem(this, name, taxRequirementKind, taxRequirementAlias, {
      steps: [firstStepName, secondStepName].map(buildTaxRequirementStep),
    });
  },
);

Then(
  'the steps of the tax requirement {string} are {string} and {string}, in that order, for {string}',
  async function (
    this: E2eWorld,
    taxRequirementAlias: string,
    firstStepName: string,
    secondStepName: string,
    name: string,
  ): Promise<void> {
    const [taxRequirement] = await readTaxItems(
      this,
      name,
      taxRequirementKind,
      taxRequirementAlias,
    );

    assert(taxRequirement !== undefined && 'steps' in taxRequirement);
    assert.deepEqual(
      taxRequirement.steps,
      [firstStepName, secondStepName].map(buildTaxRequirementStep),
    );
  },
);
