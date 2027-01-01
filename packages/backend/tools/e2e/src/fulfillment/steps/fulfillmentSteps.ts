import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type FulfillmentSet,
  type FulfillmentSetPage,
  type GeoZone,
  type GeoZoneCreation,
  type GeoZoneList,
  type GeoZonePage,
  type ServiceZone,
  type ServiceZonePage,
} from '@pimiento/backend-http';

import { assertProblem } from '../../http/assertions/assertProblem.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { addGeoZones } from '../actions/addGeoZones.js';
import { addServiceZone } from '../actions/addServiceZone.js';
import { createFulfillmentSet } from '../actions/createFulfillmentSet.js';
import { searchByName } from '../actions/searchByName.js';
import { searchWithQuery } from '../actions/searchWithQuery.js';
import { sendFulfillmentOperation } from '../actions/sendFulfillmentOperation.js';
import { EVERY_KIND_OF_GEO_ZONE_CREATION } from '../data/fulfillmentGeoZoneCreations.js';
import {
  addGeoZonesOperation,
  addServiceZoneOperation,
  createFulfillmentSetOperation,
  deleteFulfillmentSetOperation,
  deleteGeoZoneOperation,
  deleteServiceZoneOperation,
  searchFulfillmentSetsOperation,
  searchGeoZonesOperation,
  searchServiceZonesOperation,
  updateFulfillmentSetOperation,
} from '../data/fulfillmentHttpOperations.js';
import { type ScenarioFulfillmentSet } from '../models/ScenarioFulfillmentSet.js';
import { type ScenarioGeoZone } from '../models/ScenarioGeoZone.js';
import { type ScenarioServiceZone } from '../models/ScenarioServiceZone.js';

const GEO_ZONES_ADDED_STATUS: number = 201;
const NOT_FOUND_STATUS: number = 404;
const UNKNOWN_STOCK_LOCATION_ID: string =
  '00000000-0000-4000-8000-000000000000';
const PROBE_SERVICE_ZONE_NAME: string = 'Probe';
const PROBE_SERVICE_ZONE_ADDED_STATUS: number = 201;
const FULFILLMENT_SET_NOT_FOUND_CODE: string = 'fulfillment-set-not-found';

function requireFulfillmentSet(
  world: E2eWorld,
  fulfillmentSetAlias: string,
): ScenarioFulfillmentSet {
  return world.resources.require('fulfillmentSet', fulfillmentSetAlias);
}

function requireServiceZone(
  world: E2eWorld,
  serviceZoneAlias: string,
): ScenarioServiceZone {
  return world.resources.require('serviceZone', serviceZoneAlias);
}

function requireGeoZone(
  world: E2eWorld,
  geoZoneAlias: string,
): ScenarioGeoZone {
  return world.resources.require('geoZone', geoZoneAlias);
}

function requireStockLocationId(
  world: E2eWorld,
  stockLocationAlias: string,
): string {
  return world.resources.require('stockLocation', stockLocationAlias).id;
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

When(
  '{string} creates the fulfillment set {string} of the store {string} from the stock location {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    storeAlias: string,
    stockLocationAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createFulfillmentSetOperation,
      { storeId: requireStoreId(this, storeAlias) },
      {
        name: fulfillmentSetAlias,
        stockLocationId: requireStockLocationId(this, stockLocationAlias),
      },
    );
  },
);

When(
  '{string} creates a fulfillment set of an unknown store',
  async function (this: E2eWorld, name: string): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      createFulfillmentSetOperation,
      { storeId: UNKNOWN_STORE_ID },
      { name: 'Home delivery', stockLocationId: UNKNOWN_STOCK_LOCATION_ID },
    );
  },
);

Given(
  '{string} created the fulfillment set {string} of the store {string} from the stock location {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    storeAlias: string,
    stockLocationAlias: string,
  ): Promise<void> {
    await createFulfillmentSet(
      this,
      name,
      fulfillmentSetAlias,
      requireStoreId(this, storeAlias),
      requireStockLocationId(this, stockLocationAlias),
    );
  },
);

Given(
  '{string} added the service zone {string} to the fulfillment set {string}',
  async function (
    this: E2eWorld,
    name: string,
    serviceZoneAlias: string,
    fulfillmentSetAlias: string,
  ): Promise<void> {
    await addServiceZone(
      this,
      name,
      serviceZoneAlias,
      requireFulfillmentSet(this, fulfillmentSetAlias),
    );
  },
);

Given(
  '{string} added the country {string} as the geo zone {string} to the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    countryCode: string,
    geoZoneAlias: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    const serviceZone: ScenarioServiceZone = requireServiceZone(
      this,
      serviceZoneAlias,
    );

    const response: RecordedHttpResponse = await addGeoZones(
      this,
      name,
      serviceZone,
      [{ countryCode, type: 'country' }],
    );

    assertStatus(response, GEO_ZONES_ADDED_STATUS);

    const [geoZone]: GeoZone[] = requireContractBody(
      response,
      'GeoZoneList',
    ).geoZones;

    assert.ok(geoZone, 'The geo zone addition answered no geo zones');

    this.resources.record('geoZone', geoZoneAlias, {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      id: geoZone.id,
      serviceZoneId: serviceZone.id,
      storeId: serviceZone.storeId,
    });
  },
);

When(
  '{string} adds a country, a province, a city and a zip geo zone to the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    await addGeoZones(
      this,
      name,
      requireServiceZone(this, serviceZoneAlias),
      EVERY_KIND_OF_GEO_ZONE_CREATION,
    );
  },
);

When(
  '{string} adds the country {string} to the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    countryCode: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    await addGeoZones(this, name, requireServiceZone(this, serviceZoneAlias), [
      { countryCode, type: 'country' },
    ]);
  },
);

When(
  '{string} adds the province {string} of the country {string} to the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    provinceCode: string,
    countryCode: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    await addGeoZones(this, name, requireServiceZone(this, serviceZoneAlias), [
      { countryCode, provinceCode, type: 'province' },
    ]);
  },
);

When(
  '{string} adds {int} country geo zones to the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    count: number,
    serviceZoneAlias: string,
  ): Promise<void> {
    await addGeoZones(
      this,
      name,
      requireServiceZone(this, serviceZoneAlias),
      Array.from({ length: count }, (): GeoZoneCreation => ({
        countryCode: 'ES',
        type: 'country',
      })),
    );
  },
);

When(
  '{string} deletes the geo zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    geoZoneAlias: string,
  ): Promise<void> {
    const geoZone: ScenarioGeoZone = this.resources.require(
      'geoZone',
      geoZoneAlias,
    );

    await sendFulfillmentOperation(this, name, deleteGeoZoneOperation, {
      fulfillmentSetId: geoZone.fulfillmentSetId,
      geoZoneId: geoZone.id,
      serviceZoneId: geoZone.serviceZoneId,
      storeId: geoZone.storeId,
    });
  },
);

When(
  '{string} deletes the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    const serviceZone: ScenarioServiceZone = requireServiceZone(
      this,
      serviceZoneAlias,
    );

    await sendFulfillmentOperation(this, name, deleteServiceZoneOperation, {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      serviceZoneId: serviceZone.id,
      storeId: serviceZone.storeId,
    });
  },
);

When(
  '{string} deletes the fulfillment set {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    await sendFulfillmentOperation(this, name, deleteFulfillmentSetOperation, {
      fulfillmentSetId: fulfillmentSet.id,
      storeId: fulfillmentSet.storeId,
    });
  },
);

When(
  '{string} deletes the fulfillment set {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(this, name, deleteFulfillmentSetOperation, {
      fulfillmentSetId: requireFulfillmentSet(this, fulfillmentSetAlias).id,
      storeId: requireStoreId(this, storeAlias),
    });
  },
);

Then(
  'the geo zone addition of {string} answers the geo zones in the order they were sent',
  function (this: E2eWorld, name: string): void {
    const geoZoneList: GeoZoneList = requireContractBody(
      this.requireResponse(addGeoZonesOperation, name),
      'GeoZoneList',
    );

    assert.deepEqual(
      geoZoneList.geoZones.map(
        ({ id: _id, serviceZoneId: _serviceZoneId, ...geoZoneCreation }) =>
          geoZoneCreation,
      ),
      EVERY_KIND_OF_GEO_ZONE_CREATION,
    );
  },
);

Then(
  'the fulfillment set {string} is found by {string}',
  async function (
    this: E2eWorld,
    fulfillmentSetAlias: string,
    name: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    assertStatus(
      await sendFulfillmentOperation(
        this,
        name,
        addServiceZoneOperation,
        {
          fulfillmentSetId: fulfillmentSet.id,
          storeId: fulfillmentSet.storeId,
        },
        { name: PROBE_SERVICE_ZONE_NAME },
      ),
      PROBE_SERVICE_ZONE_ADDED_STATUS,
    );
  },
);

Then(
  'the fulfillment set {string} is not found by {string}',
  async function (
    this: E2eWorld,
    fulfillmentSetAlias: string,
    name: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    assertProblem(
      await sendFulfillmentOperation(
        this,
        name,
        addServiceZoneOperation,
        {
          fulfillmentSetId: fulfillmentSet.id,
          storeId: fulfillmentSet.storeId,
        },
        { name: PROBE_SERVICE_ZONE_NAME },
      ),
      NOT_FOUND_STATUS,
      FULFILLMENT_SET_NOT_FOUND_CODE,
    );
  },
);

When(
  '{string} lists the fulfillment sets of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchFulfillmentSetsOperation,
      { storeId: requireStoreId(this, storeAlias) },
      undefined,
    );
  },
);

When(
  '{string} searches the fulfillment sets of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchFulfillmentSetsOperation,
      { storeId: requireStoreId(this, storeAlias) },
      nameLike,
    );
  },
);

When(
  '{string} searches the service zones of the fulfillment set {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    nameLike: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    await searchByName(
      this,
      name,
      searchServiceZonesOperation,
      {
        fulfillmentSetId: fulfillmentSet.id,
        storeId: fulfillmentSet.storeId,
      },
      nameLike,
    );
  },
);

When(
  '{string} searches the service zones of the fulfillment set {string} through the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await searchByName(
      this,
      name,
      searchServiceZonesOperation,
      {
        fulfillmentSetId: requireFulfillmentSet(this, fulfillmentSetAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
      nameLike,
    );
  },
);

Then(
  'the fulfillment set search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstFulfillmentSetAlias: string,
    secondFulfillmentSetAlias: string,
  ): void {
    const fulfillmentSetPage: FulfillmentSetPage = requireContractBody(
      this.requireResponse(searchFulfillmentSetsOperation, name),
      'FulfillmentSetPage',
    );

    assert.deepEqual(
      fulfillmentSetPage.items.map(
        (fulfillmentSet: FulfillmentSet): string => fulfillmentSet.id,
      ),
      [
        requireFulfillmentSet(this, firstFulfillmentSetAlias).id,
        requireFulfillmentSet(this, secondFulfillmentSetAlias).id,
      ],
    );
  },
);

Then(
  'the service zone search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstServiceZoneAlias: string,
    secondServiceZoneAlias: string,
  ): void {
    const serviceZonePage: ServiceZonePage = requireContractBody(
      this.requireResponse(searchServiceZonesOperation, name),
      'ServiceZonePage',
    );

    assert.deepEqual(
      serviceZonePage.items.map(
        (serviceZone: ServiceZone): string => serviceZone.id,
      ),
      [
        requireServiceZone(this, firstServiceZoneAlias).id,
        requireServiceZone(this, secondServiceZoneAlias).id,
      ],
    );
  },
);

When(
  '{string} reads the fulfillment set {string} by its identifier',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchFulfillmentSetsOperation,
      { storeId: fulfillmentSet.storeId },
      { ids: [fulfillmentSet.id, UNKNOWN_STORE_ID] },
    );
  },
);

When(
  '{string} reads the service zone {string} by its identifier',
  async function (
    this: E2eWorld,
    name: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    const serviceZone: ScenarioServiceZone = requireServiceZone(
      this,
      serviceZoneAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchServiceZonesOperation,
      {
        fulfillmentSetId: serviceZone.fulfillmentSetId,
        storeId: serviceZone.storeId,
      },
      { ids: serviceZone.id },
    );
  },
);

When(
  '{string} lists the geo zones of the service zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    serviceZoneAlias: string,
  ): Promise<void> {
    const serviceZone: ScenarioServiceZone = requireServiceZone(
      this,
      serviceZoneAlias,
    );

    await searchWithQuery(
      this,
      name,
      searchGeoZonesOperation,
      {
        fulfillmentSetId: serviceZone.fulfillmentSetId,
        serviceZoneId: serviceZone.id,
        storeId: serviceZone.storeId,
      },
      {},
    );
  },
);

Then(
  'the fulfillment set search of {string} finds only {string}',
  function (this: E2eWorld, name: string, fulfillmentSetAlias: string): void {
    const fulfillmentSetPage: FulfillmentSetPage = requireContractBody(
      this.requireResponse(searchFulfillmentSetsOperation, name),
      'FulfillmentSetPage',
    );

    assert.deepEqual(
      fulfillmentSetPage.items.map(
        (fulfillmentSet: FulfillmentSet): string => fulfillmentSet.id,
      ),
      [requireFulfillmentSet(this, fulfillmentSetAlias).id],
    );
  },
);

Then(
  'the service zone search of {string} finds only {string}',
  function (this: E2eWorld, name: string, serviceZoneAlias: string): void {
    const serviceZonePage: ServiceZonePage = requireContractBody(
      this.requireResponse(searchServiceZonesOperation, name),
      'ServiceZonePage',
    );

    assert.deepEqual(
      serviceZonePage.items.map(
        (serviceZone: ServiceZone): string => serviceZone.id,
      ),
      [requireServiceZone(this, serviceZoneAlias).id],
    );
  },
);

Then(
  'the geo zone search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstGeoZoneAlias: string,
    secondGeoZoneAlias: string,
  ): void {
    const geoZonePage: GeoZonePage = requireContractBody(
      this.requireResponse(searchGeoZonesOperation, name),
      'GeoZonePage',
    );

    assert.deepEqual(
      geoZonePage.items.map((geoZone: GeoZone): string => geoZone.id),
      [
        requireGeoZone(this, firstGeoZoneAlias).id,
        requireGeoZone(this, secondGeoZoneAlias).id,
      ],
    );
  },
);

When(
  '{string} moves the fulfillment set {string} to the stock location {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    stockLocationAlias: string,
  ): Promise<void> {
    const fulfillmentSet: ScenarioFulfillmentSet = requireFulfillmentSet(
      this,
      fulfillmentSetAlias,
    );

    await sendFulfillmentOperation(
      this,
      name,
      updateFulfillmentSetOperation,
      { fulfillmentSetId: fulfillmentSet.id, storeId: fulfillmentSet.storeId },
      { stockLocationId: requireStockLocationId(this, stockLocationAlias) },
    );
  },
);

When(
  '{string} renames the fulfillment set {string} to {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    fulfillmentSetAlias: string,
    newName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendFulfillmentOperation(
      this,
      name,
      updateFulfillmentSetOperation,
      {
        fulfillmentSetId: requireFulfillmentSet(this, fulfillmentSetAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
      { name: newName },
    );
  },
);

When(
  '{string} lists the fulfillment sets of the store {string} from the stock location {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    stockLocationAlias: string,
  ): Promise<void> {
    await searchWithQuery(
      this,
      name,
      searchFulfillmentSetsOperation,
      { storeId: requireStoreId(this, storeAlias) },
      {
        stockLocationIds: [
          requireStockLocationId(this, stockLocationAlias),
          UNKNOWN_STOCK_LOCATION_ID,
        ],
      },
    );
  },
);

Then(
  'the fulfillment set update of {string} answers the stock location {string}',
  function (this: E2eWorld, name: string, stockLocationAlias: string): void {
    const fulfillmentSet: FulfillmentSet = requireContractBody(
      this.requireResponse(updateFulfillmentSetOperation, name),
      'FulfillmentSet',
    );

    assert.equal(
      fulfillmentSet.stockLocationId,
      requireStockLocationId(this, stockLocationAlias),
    );
  },
);
