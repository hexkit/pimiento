import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import {
  type CreateManyStockLocationRequest,
  type CreateManyStockLocationResponse,
  type DeleteManyStockLocationRequest,
  type DeleteManyStockLocationResponse,
  type StockLocationServiceClient,
  type FindManyStockLocationResponse,
  type StockLocationFindQuery,
  type UpdateStockLocationRequest,
  type UpdateStockLocationResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type StockLocationPage } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';
import { StockLocationHttpController } from './StockLocationHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedStockLocationFindQuery {
  filters: {
    ids: string[];
    nameLike: string | undefined;
    storeIds: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface StockLocationServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyStockLocationRequest,
      CreateManyStockLocationResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyStockLocationRequest,
      DeleteManyStockLocationResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<StockLocationFindQuery, FindManyStockLocationResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateStockLocationRequest, UpdateStockLocationResponse>
  >;
}

describe(StockLocationHttpController, () => {
  let stockLocationServiceClientMock: StockLocationServiceClientMock;
  let stockLocationHttpController: StockLocationHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    stockLocationServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    stockLocationHttpController = new StockLocationHttpController(
      stockLocationServiceClientMock as unknown as StockLocationServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createStockLocation', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        stockLocationServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            stockLocations: [FulfillmentFixtures.anyStockLocation],
          }),
        );

        result = await stockLocationHttpController.createStockLocation(
          FulfillmentFixtures.anyStockLocation.storeId,
          FulfillmentFixtures.anyStockLocationCreation,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call stockLocationServiceClient.createMany() with the deadline', () => {
        expect(
          stockLocationServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            stockLocations: [
              {
                address: FulfillmentFixtures.anyStockLocation.address,
                name: FulfillmentFixtures.anyStockLocation.name,
                storeId: FulfillmentFixtures.anyStockLocation.storeId,
              },
            ],
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the created stock location', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpStockLocation);
      });
    });

    describe('when called, and stockLocationServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        stockLocationServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await stockLocationHttpController.createStockLocation(
            FulfillmentFixtures.anyStockLocation.storeId,
            FulfillmentFixtures.anyStockLocationCreation,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.deleteStockLocation', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        stockLocationServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await stockLocationHttpController.deleteStockLocation(
          FulfillmentFixtures.anyStockLocation.storeId,
          FulfillmentFixtures.anyStockLocation.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call stockLocationServiceClient.deleteMany() with the deadline', () => {
        expect(
          stockLocationServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [FulfillmentFixtures.anyStockLocation.id],
            storeId: FulfillmentFixtures.anyStockLocation.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and stockLocationServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStockLocationNotFound;

        stockLocationServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await stockLocationHttpController.deleteStockLocation(
            FulfillmentFixtures.anyStockLocation.storeId,
            'not-a-uuid',
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.searchStockLocations', () => {
    describe.each<
      [string, FulfillmentNameSearchParameters, PaginatedStockLocationFindQuery]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyStockLocation.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids',
        { ids: ['a', 'b'] },
        {
          filters: {
            ids: ['a', 'b'],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyStockLocation.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike',
        { nameLike: 'Ship' },
        {
          filters: {
            ids: [],
            nameLike: 'Ship',
            storeIds: [FulfillmentFixtures.anyStockLocation.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike, a page and a page size',
        { nameLike: 'Ship', page: 3, pageSize: 50 },
        {
          filters: {
            ids: [],
            nameLike: 'Ship',
            storeIds: [FulfillmentFixtures.anyStockLocation.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedStockLocationFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            stockLocationServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                stockLocations: [FulfillmentFixtures.anyStockLocation],
              }),
            );

            result = await stockLocationHttpController.searchStockLocations(
              FulfillmentFixtures.anyStockLocation.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call stockLocationServiceClient.findMany() with the deadline', () => {
            expect(
              stockLocationServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline:
                  NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the StockLocationPage', () => {
            const expected: StockLocationPage = {
              items: [FulfillmentFixtures.anyHttpStockLocation],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and stockLocationServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        stockLocationServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await stockLocationHttpController.searchStockLocations(
            FulfillmentFixtures.anyStockLocation.storeId,
            { nameLike: '   ' },
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.updateStockLocation', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        stockLocationServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            stockLocation: FulfillmentFixtures.anyStockLocation,
          }),
        );

        result = await stockLocationHttpController.updateStockLocation(
          FulfillmentFixtures.anyStockLocation.storeId,
          FulfillmentFixtures.anyStockLocation.id,
          FulfillmentFixtures.anyStockLocationCreation,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call stockLocationServiceClient.update() with the deadline', () => {
        expect(
          stockLocationServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            address: FulfillmentFixtures.anyStockLocation.address,
            id: FulfillmentFixtures.anyStockLocation.id,
            name: FulfillmentFixtures.anyStockLocation.name,
            storeId: FulfillmentFixtures.anyStockLocation.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the updated stock location', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpStockLocation);
      });
    });

    describe('when called, with only a name', () => {
      beforeAll(async () => {
        stockLocationServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            stockLocation: FulfillmentFixtures.anyStockLocation,
          }),
        );

        await stockLocationHttpController.updateStockLocation(
          FulfillmentFixtures.anyStockLocation.storeId,
          FulfillmentFixtures.anyStockLocation.id,
          { name: FulfillmentFixtures.anyStockLocation.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call stockLocationServiceClient.update() without an address', () => {
        expect(
          stockLocationServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            address: undefined,
            id: FulfillmentFixtures.anyStockLocation.id,
            name: FulfillmentFixtures.anyStockLocation.name,
            storeId: FulfillmentFixtures.anyStockLocation.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });
    });

    describe('when called, and stockLocationServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStockLocationNotFound;

        stockLocationServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await stockLocationHttpController.updateStockLocation(
            FulfillmentFixtures.anyStockLocation.storeId,
            'not-a-uuid',
            FulfillmentFixtures.anyStockLocationCreation,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
