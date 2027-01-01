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
  type AddCartShippingMethodRequest,
  type AddCartShippingMethodResponse,
  type CartServiceClient,
  type DeleteCartShippingMethodRequest,
  type DeleteCartShippingMethodResponse,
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
import { CartShippingMethodHttpController } from './CartShippingMethodHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface CartServiceClientMock {
  addShippingMethod: Mock<
    GrpcUnaryMethod<AddCartShippingMethodRequest, AddCartShippingMethodResponse>
  >;
  deleteShippingMethod: Mock<
    GrpcUnaryMethod<
      DeleteCartShippingMethodRequest,
      DeleteCartShippingMethodResponse
    >
  >;
}

describe(CartShippingMethodHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let cartServiceClientMock: CartServiceClientMock;
  let cartShippingMethodHttpController: CartShippingMethodHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
    cartServiceClientMock = {
      addShippingMethod: vitest.fn(),
      deleteShippingMethod: vitest.fn(),
    };

    cartShippingMethodHttpController = new CartShippingMethodHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      cartServiceClientMock as unknown as CartServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.addCartShippingMethod', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.addShippingMethod.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result = await cartShippingMethodHttpController.addCartShippingMethod(
            CartFixtures.any.id,
            { shippingOptionId: 'e0000001-0000-4000-8000-000000000006' },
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

        it('should call cartServiceClient.addShippingMethod() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.addShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              cartId: CartFixtures.any.id,
              shippingOptionId: 'e0000001-0000-4000-8000-000000000006',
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
            await cartShippingMethodHttpController.addCartShippingMethod(
              CartFixtures.any.id,
              { shippingOptionId: 'e0000001-0000-4000-8000-000000000006' },
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.addShippingMethod()', () => {
          expect(
            cartServiceClientMock.addShippingMethod,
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
          cartServiceClientMock.addShippingMethod.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartShippingMethodHttpController.addCartShippingMethod(
              CartFixtures.any.id,
              { shippingOptionId: 'e0000001-0000-4000-8000-000000000006' },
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

  describe('.deleteCartShippingMethod', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.deleteShippingMethod.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result =
            await cartShippingMethodHttpController.deleteCartShippingMethod(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000005',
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

        it('should call cartServiceClient.deleteShippingMethod() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.deleteShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              cartId: CartFixtures.any.id,
              id: 'e0000001-0000-4000-8000-000000000005',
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
            await cartShippingMethodHttpController.deleteCartShippingMethod(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000005',
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.deleteShippingMethod()', () => {
          expect(
            cartServiceClientMock.deleteShippingMethod,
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
          cartServiceClientMock.deleteShippingMethod.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartShippingMethodHttpController.deleteCartShippingMethod(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000005',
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
});
