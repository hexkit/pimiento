import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type ShippingProfile,
  type ShippingProfilePage,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createShippingProfile } from '../actions/createShippingProfile.js';
import { searchByName } from '../actions/searchByName.js';
import { searchWithQuery } from '../actions/searchWithQuery.js';
import { sendFulfillmentOperation } from '../actions/sendFulfillmentOperation.js';
import {
  createShippingProfileOperation,
  deleteShippingProfileOperation,
  searchShippingProfilesOperation,
  updateShippingProfileOperation,
} from '../data/fulfillmentHttpOperations.js';
import { type ScenarioShippingProfile } from '../models/ScenarioShippingProfile.js';

const SHIPPING_PROFILES_FOUND_STATUS: number = 200;

function requireShippingProfile(
  world: E2eWorld,
  shippingProfileAlias: string,
): ScenarioShippingProfile {
  return world.resources.require('shippingProfile', shippingProfileAlias);
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function readShippingProfiles(
  response: RecordedHttpResponse,
): ShippingProfile[] {
  const shippingProfilePage: ShippingProfilePage = requireContractBody(
    response,
    'ShippingProfilePage',
  );

  return shippingProfilePage.items;
}

async function readShippingProfileNames(
  world: E2eWorld,
  name: string,
  shippingProfileAlias: string,
): Promise<string[]> {
  const shippingProfile: ScenarioShippingProfile = requireShippingProfile(
    world,
    shippingProfileAlias,
  );

  const response: RecordedHttpResponse = await searchWithQuery(
    world,
    name,
    searchShippingProfilesOperation,
    { storeId: shippingProfile.storeId },
    { ids: shippingProfile.id },
  );

  assertStatus(response, SHIPPING_PROFILES_FOUND_STATUS);

  return readShippingProfiles(response).map(
    (foundShippingProfile: ShippingProfile): string =>
      foundShippingProfile.name,
  );
}

Given(
  '{string} created the shipping profile {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createShippingProfile(
      this,
      name,
      shippingProfileAlias,
      requireStoreId(this, storeAlias),
    );
  },
);

When(
  '{string} creates the shipping profile {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createShippingProfileOperation,
      { storeId: requireStoreId(this, storeAlias) },
      { name: shippingProfileName },
    );
  },
);

When(
  '{string} creates a shipping profile of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createShippingProfileOperation,
      { storeId: UNKNOWN_STORE_ID },
      { name: 'Standard' },
    );
  },
);

When(
  '{string} renames the shipping profile {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
    newName: string,
  ): Promise<void> {
    const shippingProfile: ScenarioShippingProfile = requireShippingProfile(
      this,
      shippingProfileAlias,
    );

    await sendFulfillmentOperation(
      this,
      name,
      updateShippingProfileOperation,
      {
        shippingProfileId: shippingProfile.id,
        storeId: shippingProfile.storeId,
      },
      { name: newName },
    );
  },
);

When(
  '{string} renames the shipping profile {string} to {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
    newName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      updateShippingProfileOperation,
      {
        shippingProfileId: requireShippingProfile(this, shippingProfileAlias)
          .id,
        storeId: requireStoreId(this, storeAlias),
      },
      { name: newName },
    );
  },
);

When(
  '{string} deletes the shipping profile {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    const shippingProfile: ScenarioShippingProfile = requireShippingProfile(
      this,
      shippingProfileAlias,
    );

    await sendFulfillmentOperation(this, name, deleteShippingProfileOperation, {
      shippingProfileId: shippingProfile.id,
      storeId: shippingProfile.storeId,
    });
  },
);

When(
  '{string} deletes the shipping profile {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(this, name, deleteShippingProfileOperation, {
      shippingProfileId: requireShippingProfile(this, shippingProfileAlias).id,
      storeId: requireStoreId(this, storeAlias),
    });
  },
);

When(
  '{string} lists the shipping profiles of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchShippingProfilesOperation,
      { storeId: requireStoreId(this, storeAlias) },
      undefined,
    );
  },
);

When(
  '{string} searches the shipping profiles of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchShippingProfilesOperation,
      { storeId: requireStoreId(this, storeAlias) },
      nameLike,
    );
  },
);

When(
  '{string} reads the shipping profile {string} by its identifier',
  async function (
    this: E2eWorld,
    name: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    const shippingProfile: ScenarioShippingProfile = requireShippingProfile(
      this,
      shippingProfileAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchShippingProfilesOperation,
      { storeId: shippingProfile.storeId },
      { ids: [shippingProfile.id, UNKNOWN_STORE_ID] },
    );
  },
);

Then(
  'the shipping profile search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstShippingProfileAlias: string,
    secondShippingProfileAlias: string,
  ): void {
    assert.deepEqual(
      readShippingProfiles(
        this.requireResponse(searchShippingProfilesOperation, name),
      ).map((shippingProfile: ShippingProfile): string => shippingProfile.id),
      [
        requireShippingProfile(this, firstShippingProfileAlias).id,
        requireShippingProfile(this, secondShippingProfileAlias).id,
      ],
    );
  },
);

Then(
  'the shipping profile search of {string} finds only {string}',
  function (this: E2eWorld, name: string, shippingProfileAlias: string): void {
    assert.deepEqual(
      readShippingProfiles(
        this.requireResponse(searchShippingProfilesOperation, name),
      ).map((shippingProfile: ShippingProfile): string => shippingProfile.id),
      [requireShippingProfile(this, shippingProfileAlias).id],
    );
  },
);

Then(
  'the shipping profile {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    shippingProfileAlias: string,
    expectedName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readShippingProfileNames(this, name, shippingProfileAlias),
      [expectedName],
    );
  },
);

Then(
  'the shipping profile {string} is not found by {string}',
  async function (
    this: E2eWorld,
    shippingProfileAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readShippingProfileNames(this, name, shippingProfileAlias),
      [],
    );
  },
);
