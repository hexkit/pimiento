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
  type AddGeoZonesRequest,
  type AddGeoZonesResponse,
  type DeleteGeoZoneRequest,
  type DeleteGeoZoneResponse,
  type FindManyGeoZoneResponse,
  type FindOneFulfillmentSetResponse,
  type FindOneServiceZoneResponse,
  type FulfillmentSetFindQuery,
  type FulfillmentSetServiceClient,
  type GeoZoneFindQuery,
  type GeoZoneServiceClient,
  type ServiceZoneFindQuery,
  type ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { GeoZoneHttpController } from './GeoZoneHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface FulfillmentSetServiceClientMock {
  findOne: Mock<
    GrpcUnaryMethod<FulfillmentSetFindQuery, FindOneFulfillmentSetResponse>
  >;
}

interface GeoZoneServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<GeoZoneFindQuery, FindManyGeoZoneResponse>>;
}

interface ServiceZoneServiceClientMock {
  addGeoZones: Mock<GrpcUnaryMethod<AddGeoZonesRequest, AddGeoZonesResponse>>;
  deleteGeoZone: Mock<
    GrpcUnaryMethod<DeleteGeoZoneRequest, DeleteGeoZoneResponse>
  >;
  findOne: Mock<
    GrpcUnaryMethod<ServiceZoneFindQuery, FindOneServiceZoneResponse>
  >;
}

describe(GeoZoneHttpController, () => {
  let fulfillmentSetServiceClientMock: FulfillmentSetServiceClientMock;
  let geoZoneServiceClientMock: GeoZoneServiceClientMock;
  let serviceZoneServiceClientMock: ServiceZoneServiceClientMock;
  let geoZoneHttpController: GeoZoneHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    fulfillmentSetServiceClientMock = {
      findOne: vitest.fn(),
    };
    geoZoneServiceClientMock = {
      findMany: vitest.fn(),
    };
    serviceZoneServiceClientMock = {
      addGeoZones: vitest.fn(),
      deleteGeoZone: vitest.fn(),
      findOne: vitest.fn(),
    };

    geoZoneHttpController = new GeoZoneHttpController(
      fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
      geoZoneServiceClientMock as unknown as GeoZoneServiceClient,
      serviceZoneServiceClientMock as unknown as ServiceZoneServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.addGeoZones', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.addGeoZones.mockImplementationOnce(
          answerGrpcUnaryWith({
            geoZones: [
              FulfillmentFixtures.countryGeoZone,
              FulfillmentFixtures.zipGeoZone,
            ],
          }),
        );

        result = await geoZoneHttpController.addGeoZones(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          FulfillmentFixtures.anyServiceZone.id,
          {
            geoZones: [
              FulfillmentFixtures.countryGeoZoneCreation,
              FulfillmentFixtures.zipGeoZoneCreation,
            ],
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneServiceClient.addGeoZones() with the deadline', () => {
        expect(
          serviceZoneServiceClientMock.addGeoZones,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
            geoZones: [
              { zone: FulfillmentFixtures.countryGeoZone.zone },
              { zone: FulfillmentFixtures.zipGeoZone.zone },
            ],
            serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
            storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the added geo zones', () => {
        expect(result).toStrictEqual({
          geoZones: [
            FulfillmentFixtures.httpCountryGeoZone,
            FulfillmentFixtures.httpZipGeoZone,
          ],
        });
      });
    });

    describe('when called, and serviceZoneServiceClient.addGeoZones() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withServiceZoneNotFound;

        serviceZoneServiceClientMock.addGeoZones.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await geoZoneHttpController.addGeoZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
            'not-a-uuid',
            { geoZones: [FulfillmentFixtures.countryGeoZoneCreation] },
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

  describe('.deleteGeoZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneServiceClientMock.deleteGeoZone.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await geoZoneHttpController.deleteGeoZone(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          FulfillmentFixtures.anyServiceZone.id,
          FulfillmentFixtures.countryGeoZone.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneServiceClient.deleteGeoZone() with the deadline', () => {
        expect(
          serviceZoneServiceClientMock.deleteGeoZone,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
            id: FulfillmentFixtures.countryGeoZone.id,
            serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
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

    describe('when called, and serviceZoneServiceClient.deleteGeoZone() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withGeoZoneNotFound;

        serviceZoneServiceClientMock.deleteGeoZone.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await geoZoneHttpController.deleteGeoZone(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
            FulfillmentFixtures.anyServiceZone.id,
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

  describe('.searchGeoZones', () => {
    describe.each<
      [string, { page?: number; pageSize?: number }, number, number]
    >([
      ['no page and no page size', {}, 1, 10],
      ['a page and a page size', { page: 3, pageSize: 50 }, 3, 50],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: { page?: number; pageSize?: number },
        expectedPage: number,
        expectedPageSize: number,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            geoZoneServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                geoZones: [FulfillmentFixtures.countryGeoZone],
              }),
            );

            result = await geoZoneHttpController.searchGeoZones(
              FulfillmentFixtures.anyFulfillmentSet.storeId,
              FulfillmentFixtures.anyFulfillmentSet.id,
              FulfillmentFixtures.anyServiceZone.id,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call geoZoneServiceClient.findMany() with the deadline', () => {
            expect(
              geoZoneServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
                  ids: [],
                  serviceZoneIds: [FulfillmentFixtures.anyServiceZone.id],
                  storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
                },
                pagination: { page: expectedPage, pageSize: expectedPageSize },
              },
              new Metadata(),
              {
                deadline:
                  NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should not call serviceZoneServiceClient.findOne()', () => {
            expect(serviceZoneServiceClientMock.findOne).not.toHaveBeenCalled();
          });

          it('should return the GeoZonePage', () => {
            expect(result).toStrictEqual({
              items: [FulfillmentFixtures.httpCountryGeoZone],
              page: expectedPage,
              pageSize: expectedPageSize,
            });
          });
        });
      },
    );

    describe('when called, and geoZoneServiceClient.findMany() answers no geo zones, and serviceZoneServiceClient.findOne() answers a service zone', () => {
      let result: unknown;

      beforeAll(async () => {
        geoZoneServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ geoZones: [] }),
        );
        serviceZoneServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({
            serviceZone: FulfillmentFixtures.anyServiceZone,
          }),
        );

        result = await geoZoneHttpController.searchGeoZones(
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
          FulfillmentFixtures.anyServiceZone.id,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneServiceClient.findOne() with the deadline', () => {
        expect(
          serviceZoneServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              fulfillmentSetIds: [FulfillmentFixtures.anyFulfillmentSet.id],
              ids: [FulfillmentFixtures.anyServiceZone.id],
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

      it('should not call fulfillmentSetServiceClient.findOne()', () => {
        expect(fulfillmentSetServiceClientMock.findOne).not.toHaveBeenCalled();
      });

      it('should return an empty GeoZonePage', () => {
        expect(result).toStrictEqual({ items: [], page: 1, pageSize: 10 });
      });
    });

    describe('when called, and geoZoneServiceClient.findMany() answers no geo zones, and serviceZoneServiceClient.findOne() answers no service zone', () => {
      let thrown: unknown;

      beforeAll(async () => {
        geoZoneServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ geoZones: [] }),
        );
        serviceZoneServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );
        fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({
            fulfillmentSet: FulfillmentFixtures.anyFulfillmentSet,
          }),
        );

        try {
          await geoZoneHttpController.searchGeoZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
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

      it('should throw a service-zone-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(
          new ProblemError('service-zone-not-found'),
        );
      });
    });

    describe('when called, and geoZoneServiceClient.findMany() answers no geo zones, and fulfillmentSetServiceClient.findOne() answers no fulfillment set', () => {
      let thrown: unknown;

      beforeAll(async () => {
        geoZoneServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ geoZones: [] }),
        );
        serviceZoneServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );
        fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await geoZoneHttpController.searchGeoZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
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

      it('should throw a fulfillment-set-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(
          new ProblemError('fulfillment-set-not-found'),
        );
      });
    });

    describe('when called, and geoZoneServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withUnavailable;

        geoZoneServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await geoZoneHttpController.searchGeoZones(
            FulfillmentFixtures.anyFulfillmentSet.storeId,
            FulfillmentFixtures.anyFulfillmentSet.id,
            FulfillmentFixtures.anyServiceZone.id,
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the gRPC error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
