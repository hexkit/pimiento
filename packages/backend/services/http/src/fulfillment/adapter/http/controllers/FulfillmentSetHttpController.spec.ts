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
  type CreateManyFulfillmentSetRequest,
  type CreateManyFulfillmentSetResponse,
  type DeleteManyFulfillmentSetRequest,
  type DeleteManyFulfillmentSetResponse,
  type FulfillmentSetServiceClient,
  type FindManyFulfillmentSetResponse,
  type FulfillmentSetFindQuery,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type FulfillmentSetPage } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';
import { FulfillmentSetHttpController } from './FulfillmentSetHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedFulfillmentSetFindQuery {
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

interface FulfillmentSetServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyFulfillmentSetRequest,
      CreateManyFulfillmentSetResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyFulfillmentSetRequest,
      DeleteManyFulfillmentSetResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<FulfillmentSetFindQuery, FindManyFulfillmentSetResponse>
  >;
}

describe(FulfillmentSetHttpController, () => {
  let fulfillmentSetServiceClientMock: FulfillmentSetServiceClientMock;
  let fulfillmentSetHttpController: FulfillmentSetHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    fulfillmentSetServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
    };

    fulfillmentSetHttpController = new FulfillmentSetHttpController(
      fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createFulfillmentSet', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        fulfillmentSetServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            fulfillmentSets: [FulfillmentFixtures.anyFulfillmentSet],
          }),
        );

        result = await fulfillmentSetHttpController.createFulfillmentSet(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          { name: FulfillmentFixtures.anyFulfillmentSet.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fulfillmentSetServiceClient.createMany() with the deadline', () => {
        expect(
          fulfillmentSetServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            fulfillmentSets: [
              {
                name: FulfillmentFixtures.anyFulfillmentSet.name,
                storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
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

      it('should return the created fulfillment set', () => {
        expect(result).toStrictEqual({
          id: FulfillmentFixtures.anyFulfillmentSet.id,
          name: FulfillmentFixtures.anyFulfillmentSet.name,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        });
      });
    });

    describe('when called, and fulfillmentSetServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        fulfillmentSetServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await fulfillmentSetHttpController.createFulfillmentSet(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            { name: FulfillmentFixtures.anyFulfillmentSet.name },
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

  describe('.deleteFulfillmentSet', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        fulfillmentSetServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await fulfillmentSetHttpController.deleteFulfillmentSet(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fulfillmentSetServiceClient.deleteMany() with the deadline', () => {
        expect(
          fulfillmentSetServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [FulfillmentFixtures.anyFulfillmentSet.id],
            storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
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

    describe('when called, and fulfillmentSetServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withFulfillmentSetNotFound;

        fulfillmentSetServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await fulfillmentSetHttpController.deleteFulfillmentSet(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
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

  describe('.searchFulfillmentSets', () => {
    describe.each<
      [
        string,
        FulfillmentNameSearchParameters,
        PaginatedFulfillmentSetFindQuery,
      ]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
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
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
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
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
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
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedFulfillmentSetFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            fulfillmentSetServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                fulfillmentSets: [FulfillmentFixtures.anyFulfillmentSet],
              }),
            );

            result = await fulfillmentSetHttpController.searchFulfillmentSets(
              FulfillmentFixtures.anyFulfillmentSet.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call fulfillmentSetServiceClient.findMany() with the deadline', () => {
            expect(
              fulfillmentSetServiceClientMock.findMany,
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

          it('should return the FulfillmentSetPage', () => {
            const expected: FulfillmentSetPage = {
              items: [
                {
                  id: FulfillmentFixtures.anyFulfillmentSet.id,
                  name: FulfillmentFixtures.anyFulfillmentSet.name,
                  storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
                },
              ],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and fulfillmentSetServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        fulfillmentSetServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await fulfillmentSetHttpController.searchFulfillmentSets(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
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
});
