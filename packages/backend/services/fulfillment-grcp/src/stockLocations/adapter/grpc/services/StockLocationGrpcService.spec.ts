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
  type StockLocation,
  type StockLocationManagementInputPort,
  type StockLocationFindQuery,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyStockLocationRequest,
  type DeleteManyStockLocationRequest,
  type UpdateStockLocationRequest,
  type StockLocationAddress as StockLocationAddressMessage,
  type StockLocationFindQuery as StockLocationFindQueryMessage,
} from '@pimiento/backend-fulfillment-grpc';

import { StockLocationGrpcService } from './StockLocationGrpcService.js';

const STOCK_LOCATION_FIXTURE: StockLocation = {
  address: {
    address1: 'Calle de Alcalá 1',
    address2: 'Nave 2',
    city: 'Madrid',
    company: 'Pimiento',
    countryCode: 'ES',
    phone: '+34910000000',
    postalCode: '28014',
    provinceCode: 'M',
  },
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '60000000-0000-4000-8000-000000000001',
  name: 'Madrid warehouse',
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-20T01:00:00.000Z'),
};

describe(StockLocationGrpcService, () => {
  let stockLocationManagementInputPortMock: Mocked<
    Pick<
      StockLocationManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let stockLocationGrpcService: StockLocationGrpcService;

  beforeAll(() => {
    stockLocationManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    stockLocationGrpcService = new StockLocationGrpcService(
      stockLocationManagementInputPortMock as unknown as StockLocationManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having stock locations', () => {
      describe('when called', () => {
        let requestFixture: CreateManyStockLocationRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            stockLocations: [
              {
                address:
                  STOCK_LOCATION_FIXTURE.address as StockLocationAddressMessage,
                name: STOCK_LOCATION_FIXTURE.name,
                storeId: STOCK_LOCATION_FIXTURE.storeId,
              },
            ],
          };

          stockLocationManagementInputPortMock.createMany.mockResolvedValueOnce(
            [STOCK_LOCATION_FIXTURE],
          );

          result = await stockLocationGrpcService.createMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationManagementInputPort.createMany()', () => {
          expect(
            stockLocationManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              address:
                STOCK_LOCATION_FIXTURE.address as StockLocationAddressMessage,
              name: STOCK_LOCATION_FIXTURE.name,
              storeId: STOCK_LOCATION_FIXTURE.storeId,
            },
          ]);
        });

        it('should return the stock locations', () => {
          expect(result).toStrictEqual({
            stockLocations: [
              {
                address: STOCK_LOCATION_FIXTURE.address,
                createdAt: STOCK_LOCATION_FIXTURE.createdAt,
                id: STOCK_LOCATION_FIXTURE.id,
                name: STOCK_LOCATION_FIXTURE.name,
                storeId: STOCK_LOCATION_FIXTURE.storeId,
                updatedAt: STOCK_LOCATION_FIXTURE.updatedAt,
              },
            ],
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          stockLocationManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await stockLocationGrpcService.createMany({
              request: {
                stockLocations: [
                  {
                    address:
                      STOCK_LOCATION_FIXTURE.address as StockLocationAddressMessage,
                    name: STOCK_LOCATION_FIXTURE.name,
                    storeId: STOCK_LOCATION_FIXTURE.storeId,
                  },
                ],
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
        let requestFixture: DeleteManyStockLocationRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            ids: [STOCK_LOCATION_FIXTURE.id],
            storeId: STOCK_LOCATION_FIXTURE.storeId,
          };

          stockLocationManagementInputPortMock.deleteMany.mockResolvedValueOnce(
            undefined,
          );

          result = await stockLocationGrpcService.deleteMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationManagementInputPort.deleteMany()', () => {
          expect(
            stockLocationManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [STOCK_LOCATION_FIXTURE.id],
            storeId: STOCK_LOCATION_FIXTURE.storeId,
          });
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, StockLocationFindQueryMessage, StockLocationFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [STOCK_LOCATION_FIXTURE.id],
            nameLike: 'Pick',
            storeIds: [STOCK_LOCATION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: [STOCK_LOCATION_FIXTURE.id],
            nameLike: 'Pick',
            storeIds: [STOCK_LOCATION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: StockLocationFindQueryMessage,
        expectedQuery: StockLocationFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            stockLocationManagementInputPortMock.findMany.mockResolvedValueOnce(
              [STOCK_LOCATION_FIXTURE],
            );

            result = await stockLocationGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call stockLocationManagementInputPort.findMany()', () => {
            expect(
              stockLocationManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the stock locations', () => {
            expect(result).toStrictEqual({
              stockLocations: [STOCK_LOCATION_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and stockLocationManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          stockLocationManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await stockLocationGrpcService.findMany({ request: {} });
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
    describe('having a query of a stock location', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          stockLocationManagementInputPortMock.findOne.mockResolvedValueOnce(
            STOCK_LOCATION_FIXTURE,
          );

          result = await stockLocationGrpcService.findOne({
            request: {
              filters: {
                ids: [STOCK_LOCATION_FIXTURE.id],
                nameLike: 'Pick',
                storeIds: [STOCK_LOCATION_FIXTURE.storeId],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationManagementInputPort.findOne()', () => {
          expect(
            stockLocationManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [STOCK_LOCATION_FIXTURE.id],
              nameLike: 'Pick',
              storeIds: [STOCK_LOCATION_FIXTURE.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the stock location', () => {
          expect(result).toStrictEqual({
            stockLocation: STOCK_LOCATION_FIXTURE,
          });
        });
      });
    });

    describe('having a query of no stock location', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          stockLocationManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await stockLocationGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no stock location', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      let requestFixture: UpdateStockLocationRequest;

      beforeAll(() => {
        requestFixture = {
          address:
            STOCK_LOCATION_FIXTURE.address as StockLocationAddressMessage,
          id: STOCK_LOCATION_FIXTURE.id,
          name: STOCK_LOCATION_FIXTURE.name,
          storeId: STOCK_LOCATION_FIXTURE.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          stockLocationManagementInputPortMock.update.mockResolvedValueOnce(
            STOCK_LOCATION_FIXTURE,
          );

          result = await stockLocationGrpcService.update({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationManagementInputPort.update()', () => {
          expect(
            stockLocationManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            address:
              STOCK_LOCATION_FIXTURE.address as StockLocationAddressMessage,
            id: STOCK_LOCATION_FIXTURE.id,
            name: STOCK_LOCATION_FIXTURE.name,
            storeId: STOCK_LOCATION_FIXTURE.storeId,
          });
        });

        it('should return the stock location', () => {
          expect(result).toStrictEqual({
            stockLocation: STOCK_LOCATION_FIXTURE,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          stockLocationManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await stockLocationGrpcService.update({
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

    describe('having a request without an address', () => {
      describe('when called', () => {
        beforeAll(async () => {
          stockLocationManagementInputPortMock.update.mockResolvedValueOnce(
            STOCK_LOCATION_FIXTURE,
          );

          await stockLocationGrpcService.update({
            request: {
              id: STOCK_LOCATION_FIXTURE.id,
              name: 'Lisbon shop',
              storeId: STOCK_LOCATION_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should leave the address unset', () => {
          expect(
            stockLocationManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            address: undefined,
            id: STOCK_LOCATION_FIXTURE.id,
            name: 'Lisbon shop',
            storeId: STOCK_LOCATION_FIXTURE.storeId,
          });
        });
      });
    });
  });
});
