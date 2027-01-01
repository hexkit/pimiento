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
  type CartShippingOptionFindQuery,
  type CartShippingOptionServiceClient,
  type FindManyCartShippingOptionResponse,
  type FindOneCartResponse,
} from '@pimiento/backend-cart-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartShippingOptionHttpController } from './CartShippingOptionHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface CartServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<CartFindQuery, FindOneCartResponse>>;
}

interface CartShippingOptionServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<
      CartShippingOptionFindQuery,
      FindManyCartShippingOptionResponse
    >
  >;
}

describe(CartShippingOptionHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let cartServiceClientMock: CartServiceClientMock;
  let cartShippingOptionServiceClientMock: CartShippingOptionServiceClientMock;
  let cartShippingOptionHttpController: CartShippingOptionHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
    cartServiceClientMock = { findOne: vitest.fn() };
    cartShippingOptionServiceClientMock = { findMany: vitest.fn() };

    cartShippingOptionHttpController = new CartShippingOptionHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      cartServiceClientMock as unknown as CartServiceClient,
      cartShippingOptionServiceClientMock as unknown as CartShippingOptionServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.searchCartShippingOptions', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartShippingOptionServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              cartShippingOptions: [CartFixtures.anyCartShippingOption],
            }),
          );

          result =
            await cartShippingOptionHttpController.searchCartShippingOptions(
              CartFixtures.any.id,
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

        it('should call cartShippingOptionServiceClient.findMany() with the user of the token and the deadline', () => {
          expect(
            cartShippingOptionServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                cartId: CartFixtures.any.id,
                ids: [],
                userId: UserFixtures.any.id,
              },
              pagination: { page: 1, pageSize: 10 },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should not call cartServiceClient.findOne()', () => {
          expect(cartServiceClientMock.findOne).not.toHaveBeenCalled();
        });

        it('should return the first page', () => {
          expect(result).toStrictEqual({
            items: [CartFixtures.anyHttpCartShippingOption],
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
            await cartShippingOptionHttpController.searchCartShippingOptions(
              CartFixtures.any.id,
              {},
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartShippingOptionServiceClient.findMany()', () => {
          expect(
            cartShippingOptionServiceClientMock.findMany,
          ).not.toHaveBeenCalled();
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
          cartShippingOptionServiceClientMock.findMany.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartShippingOptionHttpController.searchCartShippingOptions(
              CartFixtures.any.id,
              {},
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

    describe('having every parameter, and an empty page of a cart of the user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartShippingOptionServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ cartShippingOptions: [] }),
          );
          cartServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({ cart: CartFixtures.any }),
          );

          result =
            await cartShippingOptionHttpController.searchCartShippingOptions(
              CartFixtures.any.id,
              {
                ids: 'e0000001-0000-4000-8000-000000000006',
                page: 2,
                pageSize: 50,
              },
              AccessTokenFixtures.any,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call cartShippingOptionServiceClient.findMany() with the user of the token and the deadline', () => {
          expect(
            cartShippingOptionServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                cartId: CartFixtures.any.id,
                ids: ['e0000001-0000-4000-8000-000000000006'],
                userId: UserFixtures.any.id,
              },
              pagination: { page: 2, pageSize: 50 },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should call cartServiceClient.findOne() with the user of the token and the deadline', () => {
          expect(cartServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: [CartFixtures.any.id],
                storeIds: [],
                userIds: [UserFixtures.any.id],
              },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + CART_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the empty page', () => {
          expect(result).toStrictEqual({ items: [], page: 2, pageSize: 50 });
        });
      });
    });

    describe('having a cart the user does not have', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartShippingOptionServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ cartShippingOptions: [] }),
          );
          cartServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          try {
            await cartShippingOptionHttpController.searchCartShippingOptions(
              CartFixtures.any.id,
              {},
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a cart-not-found ProblemError', () => {
          expect(thrown).toStrictEqual(new ProblemError('cart-not-found'));
        });
      });
    });
  });
});
