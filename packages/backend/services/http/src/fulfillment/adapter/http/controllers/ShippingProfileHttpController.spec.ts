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
  type CreateManyShippingProfileRequest,
  type CreateManyShippingProfileResponse,
  type DeleteManyShippingProfileRequest,
  type DeleteManyShippingProfileResponse,
  type ShippingProfileServiceClient,
  type FindManyShippingProfileResponse,
  type ShippingProfileFindQuery,
  type UpdateShippingProfileRequest,
  type UpdateShippingProfileResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type ShippingProfilePage } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';
import { ShippingProfileHttpController } from './ShippingProfileHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedShippingProfileFindQuery {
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

interface ShippingProfileServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyShippingProfileRequest,
      CreateManyShippingProfileResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyShippingProfileRequest,
      DeleteManyShippingProfileResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<ShippingProfileFindQuery, FindManyShippingProfileResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateShippingProfileRequest, UpdateShippingProfileResponse>
  >;
}

describe(ShippingProfileHttpController, () => {
  let shippingProfileServiceClientMock: ShippingProfileServiceClientMock;
  let shippingProfileHttpController: ShippingProfileHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    shippingProfileServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    shippingProfileHttpController = new ShippingProfileHttpController(
      shippingProfileServiceClientMock as unknown as ShippingProfileServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createShippingProfile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingProfileServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingProfiles: [FulfillmentFixtures.anyShippingProfile],
          }),
        );

        result = await shippingProfileHttpController.createShippingProfile(
          FulfillmentFixtures.anyShippingProfile.storeId,
          { name: FulfillmentFixtures.anyShippingProfile.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingProfileServiceClient.createMany() with the deadline', () => {
        expect(
          shippingProfileServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            shippingProfiles: [
              {
                name: FulfillmentFixtures.anyShippingProfile.name,
                storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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

      it('should return the created shipping profile', () => {
        expect(result).toStrictEqual({
          id: FulfillmentFixtures.anyShippingProfile.id,
          name: FulfillmentFixtures.anyShippingProfile.name,
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
        });
      });
    });

    describe('when called, and shippingProfileServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        shippingProfileServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingProfileHttpController.createShippingProfile(
            FulfillmentFixtures.anyShippingProfile.storeId,
            { name: FulfillmentFixtures.anyShippingProfile.name },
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

  describe('.deleteShippingProfile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingProfileServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await shippingProfileHttpController.deleteShippingProfile(
          FulfillmentFixtures.anyShippingProfile.storeId,
          FulfillmentFixtures.anyShippingProfile.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingProfileServiceClient.deleteMany() with the deadline', () => {
        expect(
          shippingProfileServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [FulfillmentFixtures.anyShippingProfile.id],
            storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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

    describe('when called, and shippingProfileServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withShippingProfileNotFound;

        shippingProfileServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingProfileHttpController.deleteShippingProfile(
            FulfillmentFixtures.anyShippingProfile.storeId,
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

  describe('.searchShippingProfiles', () => {
    describe.each<
      [
        string,
        FulfillmentNameSearchParameters,
        PaginatedShippingProfileFindQuery,
      ]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyShippingProfile.storeId],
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
            storeIds: [FulfillmentFixtures.anyShippingProfile.storeId],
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
            storeIds: [FulfillmentFixtures.anyShippingProfile.storeId],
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
            storeIds: [FulfillmentFixtures.anyShippingProfile.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedShippingProfileFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            shippingProfileServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                shippingProfiles: [FulfillmentFixtures.anyShippingProfile],
              }),
            );

            result = await shippingProfileHttpController.searchShippingProfiles(
              FulfillmentFixtures.anyShippingProfile.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingProfileServiceClient.findMany() with the deadline', () => {
            expect(
              shippingProfileServiceClientMock.findMany,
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

          it('should return the ShippingProfilePage', () => {
            const expected: ShippingProfilePage = {
              items: [
                {
                  id: FulfillmentFixtures.anyShippingProfile.id,
                  name: FulfillmentFixtures.anyShippingProfile.name,
                  storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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

    describe('when called, and shippingProfileServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        shippingProfileServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingProfileHttpController.searchShippingProfiles(
            FulfillmentFixtures.anyShippingProfile.storeId,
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

  describe('.updateShippingProfile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingProfileServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingProfile: FulfillmentFixtures.anyShippingProfile,
          }),
        );

        result = await shippingProfileHttpController.updateShippingProfile(
          FulfillmentFixtures.anyShippingProfile.storeId,
          FulfillmentFixtures.anyShippingProfile.id,
          { name: FulfillmentFixtures.anyShippingProfile.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingProfileServiceClient.update() with the deadline', () => {
        expect(
          shippingProfileServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            id: FulfillmentFixtures.anyShippingProfile.id,
            name: FulfillmentFixtures.anyShippingProfile.name,
            storeId: FulfillmentFixtures.anyShippingProfile.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the renamed shipping profile', () => {
        expect(result).toStrictEqual({
          id: FulfillmentFixtures.anyShippingProfile.id,
          name: FulfillmentFixtures.anyShippingProfile.name,
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
        });
      });
    });

    describe('when called, and shippingProfileServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withShippingProfileNotFound;

        shippingProfileServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingProfileHttpController.updateShippingProfile(
            FulfillmentFixtures.anyShippingProfile.storeId,
            'not-a-uuid',
            { name: FulfillmentFixtures.anyShippingProfile.name },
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
