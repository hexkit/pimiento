import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../fulfillment/actions/createFulfillmentSet.js'));
vitest.mock(import('../../fulfillment/actions/createShippingProfiles.js'));
vitest.mock(import('../../fulfillment/actions/createStockLocations.js'));
vitest.mock(import('../../priceRegions/actions/createPriceRegions.js'));
vitest.mock(import('../../products/actions/createCatalog.js'));
vitest.mock(import('../../taxes/actions/createTaxSetup.js'));

import { createFulfillmentSet } from '../../fulfillment/actions/createFulfillmentSet.js';
import { createShippingProfiles } from '../../fulfillment/actions/createShippingProfiles.js';
import { createStockLocations } from '../../fulfillment/actions/createStockLocations.js';
import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createPriceRegions } from '../../priceRegions/actions/createPriceRegions.js';
import { createCatalog } from '../../products/actions/createCatalog.js';
import { createTaxSetup } from '../../taxes/actions/createTaxSetup.js';
import { type SeedStore } from '../models/SeedStore.js';
import { createStore } from './createStore.js';

const SEED_STORE_FIXTURE: SeedStore = {
  catalog: {
    categories: [],
    products: [],
    sharedOptions: [],
    tags: [],
    types: [],
  },
  fulfillmentSets: [
    {
      name: 'Warehouse',
      serviceZones: [],
      stockLocationName: 'Bilbao warehouse',
    },
  ],
  managerEmails: ['manager.marta@seed.pimiento.test'],
  name: 'Harbor & Pine [seed]',
  priceRegions: [],
  shippingProfileNames: ['Parcels'],
  stockLocations: [
    {
      address: {
        address1: 'Muelle de Uribitarte 1',
        countryCode: 'ES',
        provinceCode: 'BI',
      },
      name: 'Bilbao warehouse',
    },
  ],
  taxSetup: { classNames: [], requirements: [], taxes: [], zones: [] },
};

describe(createStore, () => {
  describe('when called', () => {
    let addMock: Mock;
    let createMock: Mock;
    let grpcClientsFixture: GrpcClients;
    let shippingProfileIdByNameFixture: Map<string, string>;
    let stockLocationIdByNameFixture: Map<string, string>;
    let taxClassIdByNameFixture: Map<string, string>;

    beforeAll(async () => {
      addMock = GrpcUnaryMethodFixtures.withResponses({});
      createMock = GrpcUnaryMethodFixtures.withResponses({
        store: { id: 'store-id', name: SEED_STORE_FIXTURE.name },
      });
      grpcClientsFixture = {
        store: { create: createMock },
        storeManager: { add: addMock },
      } as unknown as GrpcClients;
      shippingProfileIdByNameFixture = new Map([['Parcels', 'profile-id']]);
      stockLocationIdByNameFixture = new Map([
        ['Bilbao warehouse', 'stock-location-id'],
      ]);
      taxClassIdByNameFixture = new Map([['Books', 'tax-class-id']]);

      vitest
        .mocked(createShippingProfiles)
        .mockResolvedValueOnce(shippingProfileIdByNameFixture);
      vitest
        .mocked(createStockLocations)
        .mockResolvedValueOnce(stockLocationIdByNameFixture);
      vitest
        .mocked(createTaxSetup)
        .mockResolvedValueOnce(taxClassIdByNameFixture);

      await createStore(
        grpcClientsFixture,
        SEED_STORE_FIXTURE,
        new Map([['manager.marta@seed.pimiento.test', 'user-id']]),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should create the store', () => {
      expect(readRequests(createMock)).toStrictEqual([
        { name: 'Harbor & Pine [seed]' },
      ]);
    });

    it('should add its managers', () => {
      expect(readRequests(addMock)).toStrictEqual([
        { storeId: 'store-id', userId: 'user-id' },
      ]);
    });

    it('should create its price regions', () => {
      expect(createPriceRegions).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        SEED_STORE_FIXTURE.priceRegions,
      );
    });

    it('should create its shipping profiles, stock locations and fulfillment sets', () => {
      expect(createShippingProfiles).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        ['Parcels'],
      );
      expect(createStockLocations).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        SEED_STORE_FIXTURE.stockLocations,
      );
      expect(createFulfillmentSet).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        SEED_STORE_FIXTURE.fulfillmentSets[0],
        shippingProfileIdByNameFixture,
        stockLocationIdByNameFixture,
      );
    });

    it('should create its catalog with its tax classes', () => {
      expect(createCatalog).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        SEED_STORE_FIXTURE.catalog,
        shippingProfileIdByNameFixture,
        taxClassIdByNameFixture,
      );
    });

    it('should create its tax setup', () => {
      expect(createTaxSetup).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        SEED_STORE_FIXTURE.taxSetup,
      );
    });
  });

  describe('when called, and the store service answers no store', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await createStore(
          {
            store: { create: GrpcUnaryMethodFixtures.withResponses({}) },
          } as unknown as GrpcClients,
          SEED_STORE_FIXTURE,
          new Map(),
        );
      } catch (error: unknown) {
        result = error;
      }
    });

    it('should throw an Error', () => {
      expect(result).toStrictEqual(
        new Error('The store service answered no store Harbor & Pine [seed]'),
      );
    });
  });
});
