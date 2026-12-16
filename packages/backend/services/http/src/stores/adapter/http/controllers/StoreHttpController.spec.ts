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
  type AccessTokenServiceClient,
  type AuthenticateAdminRequest,
  type AuthenticateAdminResponse,
  type AuthenticateRequest,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type CreateStoreRequest,
  type CreateStoreResponse,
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
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreHttpController } from './StoreHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const STORE_GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface StoreServiceClientMock {
  create: Mock<GrpcUnaryMethod<CreateStoreRequest, CreateStoreResponse>>;
  get: Mock<GrpcUnaryMethod<GetStoreRequest, GetStoreResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateStoreRequest, UpdateStoreResponse>>;
}

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
}

describe(StoreHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let storeServiceClientMock: StoreServiceClientMock;
  let storeHttpController: StoreHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
    };
    storeServiceClientMock = {
      create: vitest.fn(),
      get: vitest.fn(),
      update: vitest.fn(),
    };

    storeHttpController = new StoreHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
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
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.create.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeHttpController.createStore(
          AccessTokenFixtures.any,
          { name: StoreFixtures.any.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticateAdmin() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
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

    describe.each<[string, ServiceError]>([
      [
        'an INVALID_ACCESS_TOKEN failure',
        GrpcServiceErrorFixtures.withInvalidAccessToken,
      ],
      [
        'an ACCESS_FORBIDDEN failure',
        GrpcServiceErrorFixtures.withAccessForbidden,
      ],
    ])(
      'when called, and accessTokenServiceClient.authenticateAdmin() fails with %s',
      (_: string, errorFixture: ServiceError) => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await storeHttpController.createStore(AccessTokenFixtures.any, {
              name: StoreFixtures.any.name,
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeServiceClient.create()', () => {
          expect(storeServiceClientMock.create).not.toHaveBeenCalled();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      },
    );

    describe('when called, and storeServiceClient.create() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNameAlreadyUsed;

        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.create.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.createStore(AccessTokenFixtures.any, {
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

  describe('.findStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeServiceClientMock.get.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeHttpController.findStore(
          AccessTokenFixtures.any,
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticate() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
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

    describe('when called, and accessTokenServiceClient.authenticate() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.findStore(
            AccessTokenFixtures.any,
            StoreFixtures.any.id,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeServiceClient.get()', () => {
        expect(storeServiceClientMock.get).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and storeServiceClient.get() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeServiceClientMock.get.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.findStore(
            AccessTokenFixtures.any,
            'not-a-uuid',
          );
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
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.withNameRenamed }),
        );

        result = await storeHttpController.updateStore(
          AccessTokenFixtures.any,
          StoreFixtures.any.id,
          { name: StoreFixtures.withNameRenamed.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticateAdmin() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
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

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withAccessForbidden;

        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.updateStore(
            AccessTokenFixtures.any,
            StoreFixtures.any.id,
            { name: StoreFixtures.withNameRenamed.name },
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeServiceClient.update()', () => {
        expect(storeServiceClientMock.update).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and storeServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidStore;

        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.updateStore(
            AccessTokenFixtures.any,
            StoreFixtures.any.id,
            { name: '' },
          );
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
