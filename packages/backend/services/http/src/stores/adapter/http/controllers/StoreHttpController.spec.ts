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
import {
  type CreateStoreRequest,
  type CreateStoreResponse,
  type DeleteStoreRequest,
  type DeleteStoreResponse,
  type GetStoreRequest,
  type GetStoreResponse,
  type StoreServiceClient,
  type UpdateStoreRequest,
  type UpdateStoreResponse,
} from '@pimiento/backend-store-store-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreHttpController } from './StoreHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const STORE_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface StoreServiceClientMock {
  create: Mock<GrpcUnaryMethod<CreateStoreRequest, CreateStoreResponse>>;
  delete: Mock<GrpcUnaryMethod<DeleteStoreRequest, DeleteStoreResponse>>;
  get: Mock<GrpcUnaryMethod<GetStoreRequest, GetStoreResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateStoreRequest, UpdateStoreResponse>>;
}

describe(StoreHttpController, () => {
  let storeServiceClientMock: StoreServiceClientMock;
  let storeHttpController: StoreHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    storeServiceClientMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      get: vitest.fn(),
      update: vitest.fn(),
    };

    storeHttpController = new StoreHttpController(
      storeServiceClientMock as unknown as StoreServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeServiceClientMock.create.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeHttpController.createStore({
          name: StoreFixtures.any.name,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.create() with the deadline', () => {
        expect(storeServiceClientMock.create).toHaveBeenCalledExactlyOnceWith(
          { name: StoreFixtures.any.name },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(
          buildHttpStore({ store: StoreFixtures.any }),
        );
      });
    });

    describe('when called, and storeServiceClient.create() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNameAlreadyUsed;

        storeServiceClientMock.create.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.createStore({
            name: StoreFixtures.any.name,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the gRPC error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.deleteStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeServiceClientMock.delete.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await storeHttpController.deleteStore(StoreFixtures.any.id);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.delete() with the deadline', () => {
        expect(storeServiceClientMock.delete).toHaveBeenCalledExactlyOnceWith(
          { id: StoreFixtures.any.id },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and storeServiceClient.delete() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        storeServiceClientMock.delete.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.deleteStore('not-a-uuid');
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the gRPC error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.findStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeServiceClientMock.get.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeHttpController.findStore(StoreFixtures.any.id);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.get() with the deadline', () => {
        expect(storeServiceClientMock.get).toHaveBeenCalledExactlyOnceWith(
          { id: StoreFixtures.any.id },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(
          buildHttpStore({ store: StoreFixtures.any }),
        );
      });
    });

    describe('when called, and storeServiceClient.get() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        storeServiceClientMock.get.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.findStore('not-a-uuid');
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the gRPC error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.updateStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.withNameRenamed }),
        );

        result = await storeHttpController.updateStore(StoreFixtures.any.id, {
          name: StoreFixtures.withNameRenamed.name,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.update() with the deadline', () => {
        expect(storeServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
          {
            id: StoreFixtures.any.id,
            name: StoreFixtures.withNameRenamed.name,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(
          buildHttpStore({ store: StoreFixtures.withNameRenamed }),
        );
      });
    });

    describe('when called, and storeServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidStore;

        storeServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.updateStore(StoreFixtures.any.id, {
            name: '',
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the gRPC error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
