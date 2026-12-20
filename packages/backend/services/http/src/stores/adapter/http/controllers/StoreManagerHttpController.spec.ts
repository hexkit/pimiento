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
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type StoreManagerList } from '@pimiento/backend-http';
import {
  type AddStoreManagerRequest,
  type AddStoreManagerResponse,
  type ListStoreManagersRequest,
  type ListStoreManagersResponse,
  type RemoveStoreManagerRequest,
  type RemoveStoreManagerResponse,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreManagerHttpController } from './StoreManagerHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const STORE_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface StoreManagerServiceClientMock {
  add: Mock<GrpcUnaryMethod<AddStoreManagerRequest, AddStoreManagerResponse>>;
  list: Mock<
    GrpcUnaryMethod<ListStoreManagersRequest, ListStoreManagersResponse>
  >;
  remove: Mock<
    GrpcUnaryMethod<RemoveStoreManagerRequest, RemoveStoreManagerResponse>
  >;
}

describe(StoreManagerHttpController, () => {
  let storeManagerServiceClientMock: StoreManagerServiceClientMock;
  let storeManagerHttpController: StoreManagerHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    storeManagerServiceClientMock = {
      add: vitest.fn(),
      list: vitest.fn(),
      remove: vitest.fn(),
    };

    storeManagerHttpController = new StoreManagerHttpController(
      storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.addStoreManager', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagerServiceClientMock.add.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await storeManagerHttpController.addStoreManager(
          StoreFixtures.anyManager.storeId,
          StoreFixtures.anyManager.userId,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.add() with the deadline', () => {
        expect(
          storeManagerServiceClientMock.add,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: StoreFixtures.anyManager.storeId,
            userId: StoreFixtures.anyManager.userId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and storeManagerServiceClient.add() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreUserNotFound;

        storeManagerServiceClientMock.add.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerHttpController.addStoreManager(
            StoreFixtures.anyManager.storeId,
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

  describe('.listStoreManagers', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagerServiceClientMock.list.mockImplementationOnce(
          answerGrpcUnaryWith({
            managers: [StoreFixtures.anyManager, StoreFixtures.anotherManager],
          }),
        );

        result = await storeManagerHttpController.listStoreManagers(
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.list() with the deadline', () => {
        expect(
          storeManagerServiceClientMock.list,
        ).toHaveBeenCalledExactlyOnceWith(
          { storeId: StoreFixtures.any.id },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the managers in order, with only their user identifiers', () => {
        const expected: StoreManagerList = {
          managers: [
            { userId: StoreFixtures.anyManager.userId },
            { userId: StoreFixtures.anotherManager.userId },
          ],
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and storeManagerServiceClient.list() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        storeManagerServiceClientMock.list.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerHttpController.listStoreManagers(
            StoreFixtures.any.id,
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

  describe('.removeStoreManager', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagerServiceClientMock.remove.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await storeManagerHttpController.removeStoreManager(
          StoreFixtures.anyManager.storeId,
          StoreFixtures.anyManager.userId,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.remove() with the deadline', () => {
        expect(
          storeManagerServiceClientMock.remove,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: StoreFixtures.anyManager.storeId,
            userId: StoreFixtures.anyManager.userId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and storeManagerServiceClient.remove() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreDatabaseUnavailable;

        storeManagerServiceClientMock.remove.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerHttpController.removeStoreManager(
            StoreFixtures.anyManager.storeId,
            StoreFixtures.anyManager.userId,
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
