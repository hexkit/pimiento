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
  type SearchFulfillmentSetsRequest,
  type SearchFulfillmentSetsResponse,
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

interface PaginatedSearchFulfillmentSetsRequest {
  ids: string[];
  nameLike: string | undefined;
  page: number;
  pageSize: number;
  storeId: string;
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
  search: Mock<
    GrpcUnaryMethod<SearchFulfillmentSetsRequest, SearchFulfillmentSetsResponse>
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
      search: vitest.fn(),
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
        PaginatedSearchFulfillmentSetsRequest,
      ]
    >([
      [
        'no nameLike',
        {},
        {
          ids: [],
          nameLike: undefined,
          page: 1,
          pageSize: 10,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        },
      ],
      [
        'two ids',
        { ids: ['a', 'b'] },
        {
          ids: ['a', 'b'],
          nameLike: undefined,
          page: 1,
          pageSize: 10,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        },
      ],
      [
        'a nameLike',
        { nameLike: 'Ship' },
        {
          ids: [],
          nameLike: 'Ship',
          page: 1,
          pageSize: 10,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        },
      ],
      [
        'a nameLike, a page and a page size',
        { nameLike: 'Ship', page: 3, pageSize: 50 },
        {
          ids: [],
          nameLike: 'Ship',
          page: 3,
          pageSize: 50,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedSearchFulfillmentSetsRequest,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            fulfillmentSetServiceClientMock.search.mockImplementationOnce(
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

          it('should call fulfillmentSetServiceClient.search() with the deadline', () => {
            expect(
              fulfillmentSetServiceClientMock.search,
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
              page: expectedRequest.page,
              pageSize: expectedRequest.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and fulfillmentSetServiceClient.search() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        fulfillmentSetServiceClientMock.search.mockImplementationOnce(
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
