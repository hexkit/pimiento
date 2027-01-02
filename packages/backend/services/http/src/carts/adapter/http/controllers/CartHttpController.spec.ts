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
  type AuthenticateRequest,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import {
  type CartFindQuery,
  type CartServiceClient,
  type CreateCartRequest,
  type CreateCartResponse,
  type FindManyCartResponse,
  type UpdateCartRequest,
  type UpdateCartResponse,
} from '@pimiento/backend-cart-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyStoreResponse,
  type FindOneStoreResponse,
  type StoreFindQuery,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartHttpController } from './CartHttpController.js';

const DELETED_STORE_ID: string = '2f1e4c3a-6b7d-4e8f-9a0b-000000000000';
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface CartServiceClientMock {
  create: Mock<GrpcUnaryMethod<CreateCartRequest, CreateCartResponse>>;
  findMany: Mock<GrpcUnaryMethod<CartFindQuery, FindManyCartResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateCartRequest, UpdateCartResponse>>;
}

interface StoreServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<StoreFindQuery, FindManyStoreResponse>>;
  findOne: Mock<GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>>;
}

describe(CartHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let cartServiceClientMock: CartServiceClientMock;
  let storeServiceClientMock: StoreServiceClientMock;
  let cartHttpController: CartHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
    cartServiceClientMock = {
      create: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };
    storeServiceClientMock = { findMany: vitest.fn(), findOne: vitest.fn() };

    cartHttpController = new CartHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      cartServiceClientMock as unknown as CartServiceClient,
      storeServiceClientMock as unknown as StoreServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createCart', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          storeServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({ store: StoreFixtures.any }),
          );
          cartServiceClientMock.create.mockImplementationOnce(
            answerGrpcUnaryWith({ cart: CartFixtures.any }),
          );

          result = await cartHttpController.createCart(
            { countryCode: 'ES', storeId: CartFixtures.any.storeId },
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the auth service for the user of the token', () => {
          expect(
            accessTokenServiceClientMock.authenticate,
          ).toHaveBeenCalledExactlyOnceWith(
            { accessToken: AccessTokenFixtures.any },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should call cartServiceClient.create() with the user of the token and the deadline', () => {
          expect(cartServiceClientMock.create).toHaveBeenCalledExactlyOnceWith(
            {
              countryCode: 'ES',
              storeId: CartFixtures.any.storeId,
              userId: UserFixtures.any.id,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created cart', () => {
          expect(result).toStrictEqual(CartFixtures.anyHttpCart);
        });
      });
    });

    describe('having no authenticated user', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.createCart(
              { countryCode: 'ES', storeId: CartFixtures.any.storeId },
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.create()', () => {
          expect(cartServiceClientMock.create).not.toHaveBeenCalled();
        });

        it('should throw the gRPC error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a store that does not exist', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          storeServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          try {
            await cartHttpController.createCart(
              { countryCode: 'ES', storeId: CartFixtures.any.storeId },
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create nothing', () => {
          expect(cartServiceClientMock.create).not.toHaveBeenCalled();
        });

        it('should throw a store-not-found ProblemError', () => {
          expect(thrown).toStrictEqual(new ProblemError('store-not-found'));
        });
      });
    });

    describe('having a cart service failure', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          storeServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({ store: StoreFixtures.any }),
          );
          cartServiceClientMock.create.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.createCart(
              { countryCode: 'ES', storeId: CartFixtures.any.storeId },
              AccessTokenFixtures.any,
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

  describe('.searchCarts', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ carts: [CartFixtures.any] }),
          );
          storeServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
          );

          result = await cartHttpController.searchCarts(
            {},
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the auth service for the user of the token', () => {
          expect(
            accessTokenServiceClientMock.authenticate,
          ).toHaveBeenCalledExactlyOnceWith(
            { accessToken: AccessTokenFixtures.any },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should call cartServiceClient.findMany() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: [],
                isCompleted: undefined,
                storeIds: [],
                userIds: [UserFixtures.any.id],
              },
              pagination: { page: 1, pageSize: 10 },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the first page', () => {
          expect(result).toStrictEqual({
            items: [CartFixtures.anyHttpCart],
            page: 1,
            pageSize: 10,
          });
        });
      });
    });

    describe('having no authenticated user', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.searchCarts({}, AccessTokenFixtures.any);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.findMany()', () => {
          expect(cartServiceClientMock.findMany).not.toHaveBeenCalled();
        });

        it('should throw the gRPC error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a full page with two carts of one store and one of a deleted store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              carts: [
                CartFixtures.any,
                CartFixtures.any,
                { ...CartFixtures.any, storeId: DELETED_STORE_ID },
              ],
            }),
          );
          storeServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
          );

          result = await cartHttpController.searchCarts(
            { pageSize: 3 },
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask once for the stores of the page', () => {
          expect(
            storeServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            { filters: { ids: [StoreFixtures.any.id, DELETED_STORE_ID] } },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should return every cart, and no name for the deleted store', () => {
          expect(result).toStrictEqual({
            items: [
              CartFixtures.anyHttpCart,
              CartFixtures.anyHttpCart,
              {
                ...CartFixtures.anyHttpCart,
                store: { id: DELETED_STORE_ID, name: null },
              },
            ],
            page: 1,
            pageSize: 3,
          });
        });
      });
    });

    describe('having a cart service failure', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.findMany.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.searchCarts({}, AccessTokenFixtures.any);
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

    describe('having every parameter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ carts: [] }),
          );

          result = await cartHttpController.searchCarts(
            {
              ids: [CartFixtures.any.id],
              isCompleted: false,
              page: 2,
              pageSize: 5,
              storeIds: CartFixtures.any.storeId,
            },
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call cartServiceClient.findMany() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: [CartFixtures.any.id],
                isCompleted: false,
                storeIds: [CartFixtures.any.storeId],
                userIds: [UserFixtures.any.id],
              },
              pagination: { page: 2, pageSize: 5 },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should not ask for stores', () => {
          expect(storeServiceClientMock.findMany).not.toHaveBeenCalled();
        });

        it('should return the page', () => {
          expect(result).toStrictEqual({ items: [], page: 2, pageSize: 5 });
        });
      });
    });
  });

  describe('.updateCart', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result = await cartHttpController.updateCart(
            CartFixtures.any.id,
            {
              billingAddress: null,
              countryCode: 'ES',
              shippingAddress: CartFixtures.anyAddressCreation,
            },
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the auth service for the user of the token', () => {
          expect(
            accessTokenServiceClientMock.authenticate,
          ).toHaveBeenCalledExactlyOnceWith(
            { accessToken: AccessTokenFixtures.any },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should call cartServiceClient.update() with the user of the token and the deadline', () => {
          expect(cartServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
            {
              billingAddress: {},
              countryCode: 'ES',
              id: CartFixtures.any.id,
              shippingAddress: { value: CartFixtures.anyAddress },
              userId: UserFixtures.any.id,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no authenticated user', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.updateCart(
              CartFixtures.any.id,
              {
                billingAddress: null,
                countryCode: 'ES',
                shippingAddress: CartFixtures.anyAddressCreation,
              },
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.update()', () => {
          expect(cartServiceClientMock.update).not.toHaveBeenCalled();
        });

        it('should throw the gRPC error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a cart service failure', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.update.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartHttpController.updateCart(
              CartFixtures.any.id,
              {
                billingAddress: null,
                countryCode: 'ES',
                shippingAddress: CartFixtures.anyAddressCreation,
              },
              AccessTokenFixtures.any,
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

    describe('having no addresses', () => {
      describe('when called', () => {
        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          await cartHttpController.updateCart(
            CartFixtures.any.id,
            { countryCode: 'FR' },
            AccessTokenFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should leave the addresses as they are', () => {
          expect(cartServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
            {
              billingAddress: undefined,
              countryCode: 'FR',
              id: CartFixtures.any.id,
              shippingAddress: undefined,
              userId: UserFixtures.any.id,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });
      });
    });
  });
});
