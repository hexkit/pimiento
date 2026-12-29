import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxItem } from '../actions/createTaxItem.js';
import { readTaxItems } from '../actions/readTaxItems.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import { updateTaxItem } from '../actions/updateTaxItem.js';
import { buildTaxCreation } from '../calculations/buildTaxCreation.js';
import { taxKind } from '../data/taxItemKinds.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';

const TAX_UPDATED_STATUS: number = 200;

Given(
  '{string} created the tax {string} in the tax zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    taxZoneAlias: string,
  ): Promise<void> {
    const { storeId, id: taxZoneId }: ScenarioTaxItem = this.resources.require(
      'taxZone',
      taxZoneAlias,
    );

    await createTaxItem(
      this,
      name,
      taxKind,
      taxAlias,
      storeId,
      buildTaxCreation(taxAlias, taxZoneId, 'line'),
    );
  },
);

When(
  '{string} creates the tax {string} in the tax zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    taxZoneAlias: string,
  ): Promise<void> {
    const { storeId, id: taxZoneId }: ScenarioTaxItem = this.resources.require(
      'taxZone',
      taxZoneAlias,
    );

    await sendTaxOperation(this, name, taxKind.createOperation, {
      body: buildTaxCreation(taxAlias, taxZoneId, 'line'),
      pathParameters: { storeId: storeId },
    });
  },
);

Given(
  '{string} created the tax {string} for the whole order in the tax zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    taxZoneAlias: string,
  ): Promise<void> {
    const { storeId, id: taxZoneId }: ScenarioTaxItem = this.resources.require(
      'taxZone',
      taxZoneAlias,
    );

    await createTaxItem(
      this,
      name,
      taxKind,
      taxAlias,
      storeId,
      buildTaxCreation(taxAlias, taxZoneId, 'order'),
    );
  },
);

When(
  '{string} creates the tax {string} in the tax zone {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    taxZoneAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxKind.createOperation, {
      body: buildTaxCreation(
        taxAlias,
        this.resources.require('taxZone', taxZoneAlias).id,
        'line',
      ),
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

Given(
  '{string} made the base of the tax {string} include the tax {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    relatedTaxAlias: string,
  ): Promise<void> {
    assertStatus(
      await updateTaxItem(this, name, taxKind, taxAlias, {
        relations: [
          {
            conditions: [],
            kind: 'base-includes',
            relatedTaxId: this.resources.require('tax', relatedTaxAlias).id,
          },
        ],
      }),
      TAX_UPDATED_STATUS,
    );
  },
);

When(
  '{string} makes the base of the tax {string} include the tax {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
    relatedTaxAlias: string,
  ): Promise<void> {
    await updateTaxItem(this, name, taxKind, taxAlias, {
      relations: [
        {
          conditions: [],
          kind: 'base-includes',
          relatedTaxId: this.resources.require('tax', relatedTaxAlias).id,
        },
      ],
    });
  },
);

When(
  '{string} removes every relation of the tax {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
  ): Promise<void> {
    await updateTaxItem(this, name, taxKind, taxAlias, { relations: [] });
  },
);

Then(
  'the tax {string} has {int} relations for {string}',
  async function (
    this: E2eWorld,
    taxAlias: string,
    relationCount: number,
    name: string,
  ): Promise<void> {
    const [tax] = await readTaxItems(this, name, taxKind, taxAlias);

    assert(tax !== undefined && 'relations' in tax);
    assert.equal(tax.relations.length, relationCount);
  },
);
