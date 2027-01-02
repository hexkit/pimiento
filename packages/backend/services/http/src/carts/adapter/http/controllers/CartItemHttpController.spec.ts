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
  type AddCartItemsRequest,
  type AddCartItemsResponse,
  type CartServiceClient,
  type DeleteCartItemRequest,
  type DeleteCartItemResponse,
  type UpdateCartItemRequest,
  type UpdateCartItemResponse,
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
import { CartItemHttpController } from './CartItemHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface CartServiceClientMock {
  addItems: Mock<GrpcUnaryMethod<AddCartItemsRequest, AddCartItemsResponse>>;
  deleteItem: Mock<
    GrpcUnaryMethod<DeleteCartItemRequest, DeleteCartItemResponse>
  >;
  updateItem: Mock<
    GrpcUnaryMethod<UpdateCartItemRequest, UpdateCartItemResponse>
  >;
}

describe(CartItemHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let cartServiceClientMock: CartServiceClientMock;
  let cartItemHttpController: CartItemHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
    cartServiceClientMock = {
      addItems: vitest.fn(),
      deleteItem: vitest.fn(),
      updateItem: vitest.fn(),
    };

    cartItemHttpController = new CartItemHttpController(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      cartServiceClientMock as unknown as CartServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.addCartItem', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.addItems.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result = await cartItemHttpController.addCartItem(
            CartFixtures.any.id,
            {
              countryCode: 'ES',
              productVariantId: 'e0000001-0000-4000-8000-000000000003',
              quantity: 2,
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

        it('should call cartServiceClient.addItems() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.addItems,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              cartId: CartFixtures.any.id,
              expectedCountryCode: 'ES',
              items: [
                {
                  productVariantId: 'e0000001-0000-4000-8000-000000000003',
                  quantity: 2,
                },
              ],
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
            await cartItemHttpController.addCartItem(
              CartFixtures.any.id,
              {
                productVariantId: 'e0000001-0000-4000-8000-000000000003',
                quantity: 2,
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

        it('should not call cartServiceClient.addItems()', () => {
          expect(cartServiceClientMock.addItems).not.toHaveBeenCalled();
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
          cartServiceClientMock.addItems.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartItemHttpController.addCartItem(
              CartFixtures.any.id,
              {
                productVariantId: 'e0000001-0000-4000-8000-000000000003',
                quantity: 2,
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
  });

  describe('.deleteCartItem', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.deleteItem.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result = await cartItemHttpController.deleteCartItem(
            CartFixtures.any.id,
            'e0000001-0000-4000-8000-000000000001',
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

        it('should call cartServiceClient.deleteItem() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.deleteItem,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              cartId: CartFixtures.any.id,
              id: 'e0000001-0000-4000-8000-000000000001',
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
            await cartItemHttpController.deleteCartItem(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000001',
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.deleteItem()', () => {
          expect(cartServiceClientMock.deleteItem).not.toHaveBeenCalled();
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
          cartServiceClientMock.deleteItem.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartItemHttpController.deleteCartItem(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000001',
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

  describe('.updateCartItem', () => {
    describe('having a user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          cartServiceClientMock.updateItem.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          result = await cartItemHttpController.updateCartItem(
            CartFixtures.any.id,
            'e0000001-0000-4000-8000-000000000001',
            { quantity: 3 },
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

        it('should call cartServiceClient.updateItem() with the user of the token and the deadline', () => {
          expect(
            cartServiceClientMock.updateItem,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              cartId: CartFixtures.any.id,
              id: 'e0000001-0000-4000-8000-000000000001',
              quantity: 3,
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
            await cartItemHttpController.updateCartItem(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000001',
              { quantity: 3 },
              AccessTokenFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call cartServiceClient.updateItem()', () => {
          expect(cartServiceClientMock.updateItem).not.toHaveBeenCalled();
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
          cartServiceClientMock.updateItem.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await cartItemHttpController.updateCartItem(
              CartFixtures.any.id,
              'e0000001-0000-4000-8000-000000000001',
              { quantity: 3 },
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
