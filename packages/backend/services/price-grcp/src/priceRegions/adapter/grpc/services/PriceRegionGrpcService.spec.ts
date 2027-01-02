import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type PriceRegion,
  type PriceRegionManagementInputPort,
  type PriceRegionFindQuery,
} from '@pimiento/backend-price-application';
import {
  type CreateManyPriceRegionRequest,
  type CreatePriceRegion,
  type DeleteManyPriceRegionRequest,
  type UpdatePriceRegionRequest,
  type PriceRegionFindQuery as PriceRegionFindQueryMessage,
} from '@pimiento/backend-price-currency-grpc';

import { PriceRegionGrpcService } from './PriceRegionGrpcService.js';

const PRICE_REGION_FIXTURE: PriceRegion = {
  createdAt: new Date('2026-12-24T00:00:00.000Z'),
  currencyCode: 'eur',
  id: '80000000-0000-4000-8000-000000000001',
  name: 'Eurozone',
  pricesIncludeTax: false,
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-24T01:00:00.000Z'),
};

const CREATE_PRICE_REGION_FIXTURE: CreatePriceRegion = {
  countryCodes: ['ES', 'FR'],
  currencyCode: PRICE_REGION_FIXTURE.currencyCode,
  name: PRICE_REGION_FIXTURE.name,
  pricesIncludeTax: PRICE_REGION_FIXTURE.pricesIncludeTax,
  storeId: PRICE_REGION_FIXTURE.storeId,
};

describe(PriceRegionGrpcService, () => {
  let priceRegionManagementInputPortMock: Mocked<
    Pick<
      PriceRegionManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let priceRegionGrpcService: PriceRegionGrpcService;

  beforeAll(() => {
    priceRegionManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    priceRegionGrpcService = new PriceRegionGrpcService(
      priceRegionManagementInputPortMock as unknown as PriceRegionManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having price regions', () => {
      describe('when called', () => {
        let requestFixture: CreateManyPriceRegionRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            priceRegions: [CREATE_PRICE_REGION_FIXTURE],
          };

          priceRegionManagementInputPortMock.createMany.mockResolvedValueOnce([
            PRICE_REGION_FIXTURE,
          ]);

          result = await priceRegionGrpcService.createMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionManagementInputPort.createMany()', () => {
          expect(
            priceRegionManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([CREATE_PRICE_REGION_FIXTURE]);
        });

        it('should return the price regions', () => {
          expect(result).toStrictEqual({
            priceRegions: [PRICE_REGION_FIXTURE],
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          priceRegionManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await priceRegionGrpcService.createMany({
              request: {
                priceRegions: [CREATE_PRICE_REGION_FIXTURE],
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let requestFixture: DeleteManyPriceRegionRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            ids: [PRICE_REGION_FIXTURE.id],
            storeId: PRICE_REGION_FIXTURE.storeId,
          };

          priceRegionManagementInputPortMock.deleteMany.mockResolvedValueOnce(
            undefined,
          );

          result = await priceRegionGrpcService.deleteMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionManagementInputPort.deleteMany()', () => {
          expect(
            priceRegionManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [PRICE_REGION_FIXTURE.id],
            storeId: PRICE_REGION_FIXTURE.storeId,
          });
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, PriceRegionFindQueryMessage, PriceRegionFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: {
            ids: [],
            storeIds: [],
          },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [PRICE_REGION_FIXTURE.id],
            storeIds: [PRICE_REGION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: [PRICE_REGION_FIXTURE.id],
            storeIds: [PRICE_REGION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: PriceRegionFindQueryMessage,
        expectedQuery: PriceRegionFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            priceRegionManagementInputPortMock.findMany.mockResolvedValueOnce([
              PRICE_REGION_FIXTURE,
            ]);

            result = await priceRegionGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionManagementInputPort.findMany()', () => {
            expect(
              priceRegionManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the price regions', () => {
            expect(result).toStrictEqual({
              priceRegions: [PRICE_REGION_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and priceRegionManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          priceRegionManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await priceRegionGrpcService.findMany({ request: {} });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query of a price region', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionManagementInputPortMock.findOne.mockResolvedValueOnce(
            PRICE_REGION_FIXTURE,
          );

          result = await priceRegionGrpcService.findOne({
            request: {
              filters: {
                ids: [PRICE_REGION_FIXTURE.id],
                storeIds: [PRICE_REGION_FIXTURE.storeId],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionManagementInputPort.findOne()', () => {
          expect(
            priceRegionManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [PRICE_REGION_FIXTURE.id],
              storeIds: [PRICE_REGION_FIXTURE.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the price region', () => {
          expect(result).toStrictEqual({
            priceRegion: PRICE_REGION_FIXTURE,
          });
        });
      });
    });

    describe('having a query of no price region', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await priceRegionGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no price region', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      let requestFixture: UpdatePriceRegionRequest;

      beforeAll(() => {
        requestFixture = {
          countryCodes: { values: ['ES'] },
          currencyCode: PRICE_REGION_FIXTURE.currencyCode,
          id: PRICE_REGION_FIXTURE.id,
          name: PRICE_REGION_FIXTURE.name,
          pricesIncludeTax: PRICE_REGION_FIXTURE.pricesIncludeTax,
          storeId: PRICE_REGION_FIXTURE.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionManagementInputPortMock.update.mockResolvedValueOnce(
            PRICE_REGION_FIXTURE,
          );

          result = await priceRegionGrpcService.update({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionManagementInputPort.update()', () => {
          expect(
            priceRegionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            countryCodes: ['ES'],
            currencyCode: PRICE_REGION_FIXTURE.currencyCode,
            id: PRICE_REGION_FIXTURE.id,
            name: PRICE_REGION_FIXTURE.name,
            pricesIncludeTax: PRICE_REGION_FIXTURE.pricesIncludeTax,
            storeId: PRICE_REGION_FIXTURE.storeId,
          });
        });

        it('should return the price region', () => {
          expect(result).toStrictEqual({
            priceRegion: PRICE_REGION_FIXTURE,
          });
        });
      });

      describe('when called, and only the currency code is set', () => {
        beforeAll(async () => {
          priceRegionManagementInputPortMock.update.mockResolvedValueOnce(
            PRICE_REGION_FIXTURE,
          );

          await priceRegionGrpcService.update({
            request: {
              currencyCode: 'usd',
              id: PRICE_REGION_FIXTURE.id,
              storeId: PRICE_REGION_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update only the currency code', () => {
          expect(
            priceRegionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            currencyCode: 'usd',
            id: PRICE_REGION_FIXTURE.id,
            storeId: PRICE_REGION_FIXTURE.storeId,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          priceRegionManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await priceRegionGrpcService.update({
              request: requestFixture,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
