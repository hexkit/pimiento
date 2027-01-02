import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxItem } from '../actions/createTaxItem.js';
import { readTaxItems } from '../actions/readTaxItems.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import { buildCountryAreas } from '../calculations/buildCountryAreas.js';
import { buildPostalCodeAreas } from '../calculations/buildPostalCodeAreas.js';
import { createTaxZoneOperation } from '../data/taxHttpOperations.js';
import { taxZoneKind } from '../data/taxItemKinds.js';

Given(
  '{string} created the tax zone {string} of the country {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneAlias: string,
    countryCode: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxItem(
      this,
      name,
      taxZoneKind,
      taxZoneAlias,
      this.resources.require('store', storeAlias).id,
      { areas: buildCountryAreas(countryCode, []), name: taxZoneAlias },
    );
  },
);

Given(
  '{string} created the tax zone {string} of the postal codes of the country {string} that start with {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneAlias: string,
    countryCode: string,
    postalCodePrefix: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxItem(
      this,
      name,
      taxZoneKind,
      taxZoneAlias,
      this.resources.require('store', storeAlias).id,
      {
        areas: buildPostalCodeAreas(countryCode, postalCodePrefix),
        name: taxZoneAlias,
      },
    );
  },
);

When(
  '{string} creates the tax zone {string} of the country {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneAlias: string,
    countryCode: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxZoneKind.createOperation, {
      body: { areas: buildCountryAreas(countryCode, []), name: taxZoneAlias },
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

Given(
  '{string} created the tax zone {string} of the country {string} without the province {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneAlias: string,
    countryCode: string,
    provinceCode: string,
    storeAlias: string,
  ): Promise<void> {
    await createTaxItem(
      this,
      name,
      taxZoneKind,
      taxZoneAlias,
      this.resources.require('store', storeAlias).id,
      {
        areas: buildCountryAreas(countryCode, [provinceCode]),
        name: taxZoneAlias,
      },
    );
  },
);

When(
  '{string} creates the tax zone {string} of the country {string} without the province {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneAlias: string,
    countryCode: string,
    provinceCode: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxZoneKind.createOperation, {
      body: {
        areas: buildCountryAreas(countryCode, [provinceCode]),
        name: taxZoneAlias,
      },
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

When(
  '{string} creates the tax zone {string} that only excludes the province {string} of the country {string} in the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxZoneName: string,
    provinceCode: string,
    countryCode: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxZoneKind.createOperation, {
      body: {
        areas: buildCountryAreas(countryCode, [provinceCode]).slice(1),
        name: taxZoneName,
      },
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

Then(
  'the created tax zone of {string} is the country {string} without the province {string}',
  function (
    this: E2eWorld,
    name: string,
    countryCode: string,
    provinceCode: string,
  ): void {
    assert.deepEqual(
      requireContractBody(
        this.requireResponse(createTaxZoneOperation, name),
        'TaxZone',
      ).areas,
      buildCountryAreas(countryCode, [provinceCode]),
    );
  },
);

Then(
  'the tax zone {string} is the country {string} without the province {string} for {string}',
  async function (
    this: E2eWorld,
    taxZoneAlias: string,
    countryCode: string,
    provinceCode: string,
    name: string,
  ): Promise<void> {
    const [taxZone] = await readTaxItems(this, name, taxZoneKind, taxZoneAlias);

    assert(taxZone !== undefined && 'areas' in taxZone);
    assert.deepEqual(
      taxZone.areas,
      buildCountryAreas(countryCode, [provinceCode]),
    );
  },
);
