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
  type SearchGeoZonesRequest,
  type SearchGeoZonesResponse,
  type ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { GeoZoneHttpController } from './GeoZoneHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface ServiceZoneServiceClientMock {
  addGeoZones: Mock<GrpcUnaryMethod<AddGeoZonesRequest, AddGeoZonesResponse>>;
  deleteGeoZone: Mock<
    GrpcUnaryMethod<DeleteGeoZoneRequest, DeleteGeoZoneResponse>
  >;
  searchGeoZones: Mock<
    GrpcUnaryMethod<SearchGeoZonesRequest, SearchGeoZonesResponse>
  >;
}

describe(GeoZoneHttpController, () => {
  let serviceZoneServiceClientMock: ServiceZoneServiceClientMock;
  let geoZoneHttpController: GeoZoneHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    serviceZoneServiceClientMock = {
      addGeoZones: vitest.fn(),
      deleteGeoZone: vitest.fn(),
      searchGeoZones: vitest.fn(),
    };

    geoZoneHttpController = new GeoZoneHttpController(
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
            serviceZoneServiceClientMock.searchGeoZones.mockImplementationOnce(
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

          it('should call serviceZoneServiceClient.searchGeoZones() with the deadline', () => {
            expect(
              serviceZoneServiceClientMock.searchGeoZones,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
                page: expectedPage,
                pageSize: expectedPageSize,
                serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
                storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
              },
              new Metadata(),
              {
                deadline:
                  NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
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

    describe('when called, and serviceZoneServiceClient.searchGeoZones() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withServiceZoneNotFound;

        serviceZoneServiceClientMock.searchGeoZones.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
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

      it('should throw the gRPC error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
