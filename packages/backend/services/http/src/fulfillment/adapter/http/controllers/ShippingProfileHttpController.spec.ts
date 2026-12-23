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
  type SearchShippingProfilesRequest,
  type SearchShippingProfilesResponse,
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

interface PaginatedSearchShippingProfilesRequest {
  ids: string[];
  nameLike: string | undefined;
  page: number;
  pageSize: number;
  storeId: string;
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
  search: Mock<
    GrpcUnaryMethod<
      SearchShippingProfilesRequest,
      SearchShippingProfilesResponse
    >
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
      search: vitest.fn(),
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
        PaginatedSearchShippingProfilesRequest,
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
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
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
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedSearchShippingProfilesRequest,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            shippingProfileServiceClientMock.search.mockImplementationOnce(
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

          it('should call shippingProfileServiceClient.search() with the deadline', () => {
            expect(
              shippingProfileServiceClientMock.search,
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
              page: expectedRequest.page,
              pageSize: expectedRequest.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and shippingProfileServiceClient.search() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        shippingProfileServiceClientMock.search.mockImplementationOnce(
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
