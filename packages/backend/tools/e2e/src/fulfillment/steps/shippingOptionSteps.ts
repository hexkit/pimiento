import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type ShippingOption,
  type ShippingOptionCreation,
  type ShippingOptionPrice,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { buildScenarioCurrencyCode } from '../../scenarios/calculations/buildScenarioCurrencyCode.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { searchWithQuery } from '../actions/searchWithQuery.js';
import { sendFulfillmentOperation } from '../actions/sendFulfillmentOperation.js';
import { buildCentsPriceSet } from '../calculations/buildCentsPriceSet.js';
import {
  createShippingOptionOperation,
  deleteShippingOptionOperation,
  searchShippingOptionsOperation,
  updateShippingOptionOperation,
} from '../data/fulfillmentHttpOperations.js';
import { type ScenarioShippingOption } from '../models/ScenarioShippingOption.js';
import { type ScenarioShippingProfile } from '../models/ScenarioShippingProfile.js';

const SHIPPING_OPTION_CREATED_STATUS: number = 201;
const SHIPPING_OPTIONS_FOUND_STATUS: number = 200;
const ANY_CENTS: number = 1050;

function requireCurrencyCode(world: E2eWorld, currencyAlias: string): string {
  return world.resources.require('currency', currencyAlias).code;
}

function requireShippingOption(
  world: E2eWorld,
  shippingOptionAlias: string,
): ScenarioShippingOption {
  return world.resources.require('shippingOption', shippingOptionAlias);
}

function buildShippingOptionPathParameters(
  shippingOption: ScenarioShippingOption,
): { shippingOptionId: string; shippingProfileId: string; storeId: string } {
  return {
    shippingOptionId: shippingOption.id,
    shippingProfileId: shippingOption.shippingProfileId,
    storeId: shippingOption.storeId,
  };
}

async function sendShippingOptionCreation(
  world: E2eWorld,
  name: string,
  shippingProfileAlias: string,
  shippingOptionCreation: ShippingOptionCreation,
): Promise<RecordedHttpResponse> {
  const shippingProfile: ScenarioShippingProfile = world.resources.require(
    'shippingProfile',
    shippingProfileAlias,
  );

  return sendFulfillmentOperation(
    world,
    name,
    createShippingOptionOperation,
    {
      shippingProfileId: shippingProfile.id,
      storeId: shippingProfile.storeId,
    },
    shippingOptionCreation,
  );
}

async function readShippingOptions(
  world: E2eWorld,
  name: string,
  shippingOptionAlias: string,
): Promise<ShippingOption[]> {
  const shippingOption: ScenarioShippingOption = requireShippingOption(
    world,
    shippingOptionAlias,
  );

  const response: RecordedHttpResponse = await searchWithQuery(
    world,
    name,
    searchShippingOptionsOperation,
    {
      shippingProfileId: shippingOption.shippingProfileId,
      storeId: shippingOption.storeId,
    },
    { ids: shippingOption.id },
  );

  assertStatus(response, SHIPPING_OPTIONS_FOUND_STATUS);

  return requireContractBody(response, 'ShippingOptionPage').items;
}

Given(
  '{string} created the shipping option {string} of the shipping profile {string} to the service zone {string} for {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    shippingProfileAlias: string,
    serviceZoneAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    const response: RecordedHttpResponse = await sendShippingOptionCreation(
      this,
      name,
      shippingProfileAlias,
      {
        name: shippingOptionAlias,
        priceSet: buildCentsPriceSet(
          requireCurrencyCode(this, currencyAlias),
          cents,
        ),
        serviceZoneId: this.resources.require('serviceZone', serviceZoneAlias)
          .id,
      },
    );

    assertStatus(response, SHIPPING_OPTION_CREATED_STATUS);

    const shippingOption: ShippingOption = requireContractBody(
      response,
      'ShippingOption',
    );

    this.resources.record('shippingOption', shippingOptionAlias, {
      id: shippingOption.id,
      shippingProfileId: shippingOption.shippingProfileId,
      storeId: shippingOption.storeId,
    });
  },
);

When(
  '{string} creates the shipping option {string} of the shipping profile {string} to the service zone {string} for {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionName: string,
    shippingProfileAlias: string,
    serviceZoneAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await sendShippingOptionCreation(this, name, shippingProfileAlias, {
      name: shippingOptionName,
      priceSet: buildCentsPriceSet(
        requireCurrencyCode(this, currencyAlias),
        cents,
      ),
      serviceZoneId: this.resources.require('serviceZone', serviceZoneAlias).id,
    });
  },
);

When(
  '{string} creates the shipping option {string} of the shipping profile {string} to the service zone {string} in an unknown currency',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionName: string,
    shippingProfileAlias: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    await sendShippingOptionCreation(this, name, shippingProfileAlias, {
      name: shippingOptionName,
      priceSet: buildCentsPriceSet(buildScenarioCurrencyCode(), ANY_CENTS),
      serviceZoneId: this.resources.require('serviceZone', serviceZoneAlias).id,
    });
  },
);

When(
  '{string} renames the shipping option {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    newName: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      updateShippingOptionOperation,
      buildShippingOptionPathParameters(
        requireShippingOption(this, shippingOptionAlias),
      ),
      { name: newName },
    );
  },
);

When(
  '{string} prices the shipping option {string} at {int} cents of {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    cents: number,
    currencyAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      updateShippingOptionOperation,
      buildShippingOptionPathParameters(
        requireShippingOption(this, shippingOptionAlias),
      ),
      {
        priceSet: buildCentsPriceSet(
          requireCurrencyCode(this, currencyAlias),
          cents,
        ),
      },
    );
  },
);

When(
  '{string} deletes the shipping option {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      deleteShippingOptionOperation,
      buildShippingOptionPathParameters(
        requireShippingOption(this, shippingOptionAlias),
      ),
    );
  },
);

When(
  '{string} deletes the shipping option {string} through the shipping profile {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingOptionAlias: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    const shippingProfile: ScenarioShippingProfile = this.resources.require(
      'shippingProfile',
      shippingProfileAlias,
    );

    await sendFulfillmentOperation(this, name, deleteShippingOptionOperation, {
      shippingOptionId: requireShippingOption(this, shippingOptionAlias).id,
      shippingProfileId: shippingProfile.id,
      storeId: shippingProfile.storeId,
    });
  },
);

When(
  '{string} lists the shipping options of the shipping profile {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    const shippingProfile: ScenarioShippingProfile = this.resources.require(
      'shippingProfile',
      shippingProfileAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchShippingOptionsOperation,
      {
        shippingProfileId: shippingProfile.id,
        storeId: shippingProfile.storeId,
      },
      {},
    );
  },
);

Then(
  'the shipping option search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstShippingOptionAlias: string,
    secondShippingOptionAlias: string,
  ): void {
    assert.deepEqual(
      requireContractBody(
        this.requireResponse(searchShippingOptionsOperation, name),
        'ShippingOptionPage',
      ).items.map(
        (shippingOption: ShippingOption): string => shippingOption.id,
      ),
      [
        requireShippingOption(this, firstShippingOptionAlias).id,
        requireShippingOption(this, secondShippingOptionAlias).id,
      ],
    );
  },
);

Then(
  'the shipping option {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    shippingOptionAlias: string,
    expectedName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readShippingOptions(this, name, shippingOptionAlias)).map(
        (shippingOption: ShippingOption): string => shippingOption.name,
      ),
      [expectedName],
    );
  },
);

Then(
  'the shipping option {string} costs only {int} cents of {string} for {string}',
  async function (
    this: E2eWorld,
    shippingOptionAlias: string,
    expectedCents: number,
    currencyAlias: string,
    name: string,
  ): Promise<void> {
    const expectedPrices: ShippingOptionPrice[] = buildCentsPriceSet(
      requireCurrencyCode(this, currencyAlias),
      expectedCents,
    ).prices;

    assert.deepEqual(
      (await readShippingOptions(this, name, shippingOptionAlias)).map(
        (shippingOption: ShippingOption): ShippingOptionPrice[] =>
          shippingOption.priceSet.prices,
      ),
      [expectedPrices],
    );
  },
);

Then(
  'the shipping option {string} is not found by {string}',
  async function (
    this: E2eWorld,
    shippingOptionAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readShippingOptions(this, name, shippingOptionAlias),
      [],
    );
  },
);
