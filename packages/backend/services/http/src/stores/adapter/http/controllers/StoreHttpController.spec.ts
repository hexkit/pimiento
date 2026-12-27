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
import { type StorePage } from '@pimiento/backend-http';
import {
  type CreateStoreRequest,
  type CreateStoreResponse,
  type DeleteStoreRequest,
  type DeleteStoreResponse,
  type FindManyStoreManagerResponse,
  type FindManyStoreResponse,
  type FindOneStoreResponse,
  type StoreFindQuery,
  type StoreManagerFindQuery,
  type StoreManagerServiceClient,
  type StoreServiceClient,
  type UpdateStoreRequest,
  type UpdateStoreResponse,
} from '@pimiento/backend-store-store-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { type StoreSearchParameters } from '../models/StoreSearchParameters.js';
import { StoreHttpController } from './StoreHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const STORE_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
}

interface StoreManagerServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<StoreManagerFindQuery, FindManyStoreManagerResponse>
  >;
}

interface StoreServiceClientMock {
  create: Mock<GrpcUnaryMethod<CreateStoreRequest, CreateStoreResponse>>;
  delete: Mock<GrpcUnaryMethod<DeleteStoreRequest, DeleteStoreResponse>>;
  findMany: Mock<GrpcUnaryMethod<StoreFindQuery, FindManyStoreResponse>>;
  findOne: Mock<GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateStoreRequest, UpdateStoreResponse>>;
}

interface PaginatedStoreFindQuery {
  filters: {
    ids: string[];
    nameLike: string | undefined;
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

describe(StoreHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let storeManagerServiceClientMock: StoreManagerServiceClientMock;
  let storeServiceClientMock: StoreServiceClientMock;
  let storeHttpController: StoreHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
    };
    storeManagerServiceClientMock = {
      findMany: vitest.fn(),
    };
    storeServiceClientMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    storeHttpController = new StoreHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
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
        storeServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeHttpController.findStore(StoreFixtures.any.id);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.findOne() with the deadline', () => {
        expect(storeServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
          { filters: { ids: [StoreFixtures.any.id] } },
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

    describe('when called, and storeServiceClient.findOne() answers no store', () => {
      let result: unknown;

      beforeAll(async () => {
        storeServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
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

      it('should throw a store-not-found ProblemError', () => {
        expect(result).toStrictEqual(new ProblemError('store-not-found'));
      });
    });

    describe('when called, and storeServiceClient.findOne() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withUnavailable;

        storeServiceClientMock.findOne.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.findStore(StoreFixtures.any.id);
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

  describe('.searchStores', () => {
    describe.each<[string, StoreSearchParameters, PaginatedStoreFindQuery]>([
      [
        'no parameters',
        {},
        {
          filters: { ids: [], nameLike: undefined },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a page and a page size',
        { page: 3, pageSize: 50 },
        {
          filters: { ids: [], nameLike: undefined },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
      [
        'an id',
        { ids: StoreFixtures.any.id },
        {
          filters: { ids: [StoreFixtures.any.id], nameLike: undefined },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'many ids',
        { ids: [StoreFixtures.any.id, 'not-a-uuid'] },
        {
          filters: {
            ids: [StoreFixtures.any.id, 'not-a-uuid'],
            nameLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike',
        { nameLike: 'OUTLET' },
        {
          filters: { ids: [], nameLike: 'OUTLET' },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: StoreSearchParameters,
        expectedRequest: PaginatedStoreFindQuery,
      ) => {
        describe('when called, and the user is an admin', () => {
          let result: unknown;

          beforeAll(async () => {
            accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
              answerGrpcUnaryWith({
                user: UserFixtures.withRolesAdminAndMember,
              }),
            );
            storeServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                stores: [StoreFixtures.any, StoreFixtures.withNameRenamed],
              }),
            );

            result = await storeHttpController.searchStores(
              parametersFixture,
              AccessTokenFixtures.any,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call accessTokenServiceClient.authenticateAdmin() with the access token', () => {
            expect(
              accessTokenServiceClientMock.authenticateAdmin,
            ).toHaveBeenCalledExactlyOnceWith(
              { accessToken: AccessTokenFixtures.any },
              new Metadata(),
              { deadline: expect.any(Number) },
              expect.any(Function),
            );
          });

          it('should not call storeManagerServiceClient.findMany()', () => {
            expect(
              storeManagerServiceClientMock.findMany,
            ).not.toHaveBeenCalled();
          });

          it('should call storeServiceClient.findMany() with the filters, the page and the deadline', () => {
            expect(
              storeServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the StorePage', () => {
            const expected: StorePage = {
              items: [
                buildHttpStore({ store: StoreFixtures.any }),
                buildHttpStore({ store: StoreFixtures.withNameRenamed }),
              ],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe.each<[string, StoreSearchParameters, string[]]>([
      ['no parameters', {}, []],
      ['an id', { ids: StoreFixtures.any.id }, [StoreFixtures.any.id]],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: StoreSearchParameters,
        expectedStoreIds: string[],
      ) => {
        describe('when called, and the user manages a store', () => {
          let result: unknown;

          beforeAll(async () => {
            accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
              failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
            );
            accessTokenServiceClientMock.authenticate.mockImplementationOnce(
              answerGrpcUnaryWith({ user: UserFixtures.any }),
            );
            storeManagerServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ managers: [StoreFixtures.anyManager] }),
            );
            storeServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
            );

            result = await storeHttpController.searchStores(
              parametersFixture,
              AccessTokenFixtures.any,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storeManagerServiceClient.findMany() with the requested ids and the user id', () => {
            expect(
              storeManagerServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  storeIds: expectedStoreIds,
                  userIds: [UserFixtures.any.id],
                },
              },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should call storeServiceClient.findMany() with the managed store ids', () => {
            const expected: PaginatedStoreFindQuery = {
              filters: {
                ids: [StoreFixtures.anyManager.storeId],
                nameLike: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            };

            expect(
              storeServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expected,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the StorePage', () => {
            const expected: StorePage = {
              items: [buildHttpStore({ store: StoreFixtures.any })],
              page: 1,
              pageSize: 10,
            };

            expect(result).toStrictEqual(expected);
          });
        });

        describe('when called, and the user manages none of the stores', () => {
          let result: unknown;

          beforeAll(async () => {
            accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
              failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
            );
            accessTokenServiceClientMock.authenticate.mockImplementationOnce(
              answerGrpcUnaryWith({ user: UserFixtures.any }),
            );
            storeManagerServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ managers: [] }),
            );

            result = await storeHttpController.searchStores(
              parametersFixture,
              AccessTokenFixtures.any,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call storeServiceClient.findMany()', () => {
            expect(storeServiceClientMock.findMany).not.toHaveBeenCalled();
          });

          it('should return an empty StorePage', () => {
            const expected: StorePage = { items: [], page: 1, pageSize: 10 };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and storeServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidStoreQuery;

        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeHttpController.searchStores({}, AccessTokenFixtures.any);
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
