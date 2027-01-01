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
  type CreateManyServiceZoneRequest,
  type CreateManyServiceZoneResponse,
  type DeleteManyServiceZoneRequest,
  type DeleteManyServiceZoneResponse,
  type FindManyServiceZoneResponse,
  type FindOneFulfillmentSetResponse,
  type FulfillmentSetFindQuery,
  type FulfillmentSetServiceClient,
  type ServiceZoneFindQuery,
  type ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type ServiceZonePage } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';
import { ServiceZoneHttpController } from './ServiceZoneHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedServiceZoneFindQuery {
  filters: {
    fulfillmentSetIds: string[];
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
  findOne: Mock<
    GrpcUnaryMethod<FulfillmentSetFindQuery, FindOneFulfillmentSetResponse>
  >;
}

interface ServiceZoneServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyServiceZoneRequest, CreateManyServiceZoneResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyServiceZoneRequest, DeleteManyServiceZoneResponse>
  >;
  findMany: Mock<
    GrpcUnaryMethod<ServiceZoneFindQuery, FindManyServiceZoneResponse>
  >;
}

describe(ServiceZoneHttpController, () => {
  let fulfillmentSetServiceClientMock: FulfillmentSetServiceClientMock;
  let serviceZoneServiceClientMock: ServiceZoneServiceClientMock;
  let serviceZoneHttpController: ServiceZoneHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    fulfillmentSetServiceClientMock = {
      findOne: vitest.fn(),
    };
    serviceZoneServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
    };

    serviceZoneHttpController = new ServiceZoneHttpController(
      fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
      serviceZoneServiceClientMock as unknown as ServiceZoneServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.addServiceZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            serviceZones: [FulfillmentFixtures.anyServiceZone],
          }),
        );

        result = await serviceZoneHttpController.addServiceZone(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          { name: FulfillmentFixtures.anyServiceZone.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneServiceClient.createMany() with the deadline', () => {
        expect(
          serviceZoneServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            serviceZones: [
              {
                fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
                geoZones: [],
                name: FulfillmentFixtures.anyServiceZone.name,
              },
            ],
            storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the added service zone', () => {
        expect(result).toStrictEqual({
          fulfillmentSetId: FulfillmentFixtures.anyServiceZone.fulfillmentSetId,
          id: FulfillmentFixtures.anyServiceZone.id,
          name: FulfillmentFixtures.anyServiceZone.name,
        });
      });
    });

    describe('when called, and serviceZoneServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withFulfillmentSetNotFound;

        serviceZoneServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await serviceZoneHttpController.addServiceZone(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            'not-a-uuid',
            { name: FulfillmentFixtures.anyServiceZone.name },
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

  describe('.deleteServiceZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await serviceZoneHttpController.deleteServiceZone(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          FulfillmentFixtures.anyServiceZone.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneServiceClient.deleteMany() with the deadline', () => {
        expect(
          serviceZoneServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
            ids: [FulfillmentFixtures.anyServiceZone.id],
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

    describe('when called, and serviceZoneServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withServiceZoneNotFound;

        serviceZoneServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await serviceZoneHttpController.deleteServiceZone(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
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

  describe('.searchServiceZones', () => {
    describe.each<
      [string, FulfillmentNameSearchParameters, PaginatedServiceZoneFindQuery]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
            ids: [],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'one id',
        { ids: 'a' },
        {
          filters: {
            fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
            ids: ['a'],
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
            fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
            ids: ['a', 'b'],
            nameLike: undefined,
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike',
        { nameLike: 'Iber' },
        {
          filters: {
            fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
            ids: [],
            nameLike: 'Iber',
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike, a page and a page size',
        { nameLike: 'Iber', page: 2, pageSize: 5 },
        {
          filters: {
            fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
            ids: [],
            nameLike: 'Iber',
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: FulfillmentNameSearchParameters,
        expectedRequest: PaginatedServiceZoneFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            serviceZoneServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                serviceZones: [FulfillmentFixtures.anyServiceZone],
              }),
            );

            result = await serviceZoneHttpController.searchServiceZones(
              FulfillmentFixtures.anyFulfillmentSet.storeId,
              FulfillmentFixtures.anyFulfillmentSet.id,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call serviceZoneServiceClient.findMany() with the deadline', () => {
            expect(
              serviceZoneServiceClientMock.findMany,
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

          it('should not call fulfillmentSetServiceClient.findOne()', () => {
            expect(
              fulfillmentSetServiceClientMock.findOne,
            ).not.toHaveBeenCalled();
          });

          it('should return the ServiceZonePage', () => {
            const expected: ServiceZonePage = {
              items: [
                {
                  fulfillmentSetId:
                    FulfillmentFixtures.anyServiceZone.fulfillmentSetId,
                  id: FulfillmentFixtures.anyServiceZone.id,
                  name: FulfillmentFixtures.anyServiceZone.name,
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

    describe('when called, and serviceZoneServiceClient.findMany() answers no service zones, and fulfillmentSetServiceClient.findOne() answers a fulfillment set', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ serviceZones: [] }),
        );
        fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({
            fulfillmentSet: FulfillmentFixtures.anyFulfillmentSet,
          }),
        );

        result = await serviceZoneHttpController.searchServiceZones(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fulfillmentSetServiceClient.findOne() with the deadline', () => {
        expect(
          fulfillmentSetServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [FulfillmentFixtures.anyFulfillmentSet.id],
              stockLocationIds: [],
              storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
            },
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return an empty ServiceZonePage', () => {
        expect(result).toStrictEqual({ items: [], page: 1, pageSize: 10 });
      });
    });

    describe('when called, and serviceZoneServiceClient.findMany() answers no service zones, and fulfillmentSetServiceClient.findOne() answers no fulfillment set', () => {
      let thrown: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ serviceZones: [] }),
        );
        fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await serviceZoneHttpController.searchServiceZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            'not-a-uuid',
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a fulfillment-set-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(
          new ProblemError('fulfillment-set-not-found'),
        );
      });
    });

    describe('when called, and serviceZoneServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withUnavailable;

        serviceZoneServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await serviceZoneHttpController.searchServiceZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
            { nameLike: 'Iber' },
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
