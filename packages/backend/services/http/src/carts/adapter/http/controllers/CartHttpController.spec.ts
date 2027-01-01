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
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartHttpController } from './CartHttpController.js';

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

describe(CartHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let cartServiceClientMock: CartServiceClientMock;
  let cartHttpController: CartHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
    cartServiceClientMock = {
      create: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    cartHttpController = new CartHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      cartServiceClientMock as unknown as CartServiceClient,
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

    describe('having a cart service failure', () => {
      describe('when called', () => {
        let errorFixture: ServiceError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = GrpcServiceErrorFixtures.withUnavailable;
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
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
