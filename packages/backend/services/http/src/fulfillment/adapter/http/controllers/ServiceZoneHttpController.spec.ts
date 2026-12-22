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
  type ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { ServiceZoneHttpController } from './ServiceZoneHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface ServiceZoneServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyServiceZoneRequest, CreateManyServiceZoneResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyServiceZoneRequest, DeleteManyServiceZoneResponse>
  >;
}

describe(ServiceZoneHttpController, () => {
  let serviceZoneServiceClientMock: ServiceZoneServiceClientMock;
  let serviceZoneHttpController: ServiceZoneHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    serviceZoneServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
    };

    serviceZoneHttpController = new ServiceZoneHttpController(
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
});
