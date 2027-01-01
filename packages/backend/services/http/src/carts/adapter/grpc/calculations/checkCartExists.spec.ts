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
  type CartFindQuery,
  type CartServiceClient,
  type FindOneCartResponse,
} from '@pimiento/backend-cart-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { CartFixtures } from '../../http/fixtures/CartFixtures.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../data/cartGrpcTimeoutMilliseconds.js';
import { checkCartExists } from './checkCartExists.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface CartServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<CartFindQuery, FindOneCartResponse>>;
}

describe(checkCartExists, () => {
  let cartServiceClientMock: CartServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    cartServiceClientMock = { findOne: vitest.fn() };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and cartServiceClient.findOne() answers a cart', () => {
    let result: unknown;

    beforeAll(async () => {
      cartServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({ cart: CartFixtures.any }),
      );

      result = await checkCartExists(
        cartServiceClientMock as unknown as CartServiceClient,
        CartFixtures.any.id,
        CartFixtures.any.userId,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call cartServiceClient.findOne() with the cart, its user, and the deadline', () => {
      expect(cartServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
        {
          filters: {
            ids: [CartFixtures.any.id],
            storeIds: [],
            userIds: [CartFixtures.any.userId],
          },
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

  describe('when called, and cartServiceClient.findOne() answers no cart', () => {
    let thrown: unknown;

    beforeAll(async () => {
      cartServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await checkCartExists(
          cartServiceClientMock as unknown as CartServiceClient,
          CartFixtures.any.id,
          CartFixtures.any.userId,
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

  describe('when called, and cartServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;
      cartServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await checkCartExists(
          cartServiceClientMock as unknown as CartServiceClient,
          CartFixtures.any.id,
          CartFixtures.any.userId,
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
