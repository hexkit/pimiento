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
  type FindOneProductResponse,
  type ProductFindQuery,
  type ProductServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { ProductFixtures } from '../../http/fixtures/ProductFixtures.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../data/productGrpcTimeoutMilliseconds.js';
import { findProductOrThrow } from './findProductOrThrow.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface ProductServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<ProductFindQuery, FindOneProductResponse>>;
}

describe(findProductOrThrow, () => {
  let productServiceClientMock: ProductServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and productServiceClient.findOne() answers a product', () => {
    let result: unknown;

    beforeAll(async () => {
      productServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({
          product: ProductFixtures.anyProduct,
        }),
      );

      result = await findProductOrThrow(
        productServiceClientMock as unknown as ProductServiceClient,
        ProductFixtures.anyProduct.storeId,
        ProductFixtures.anyProduct.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call productServiceClient.findOne() with the deadline', () => {
      expect(productServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
        {
          filters: {
            ids: [ProductFixtures.anyProduct.id],
            statuses: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
        },
        new Metadata(),
        { deadline: NOW_MILLISECONDS + PRODUCT_GRPC_TIMEOUT_MILLISECONDS },
        expect.any(Function),
      );
    });

    it('should return the product', () => {
      expect(result).toStrictEqual(ProductFixtures.anyProduct);
    });
  });

  describe('when called, and productServiceClient.findOne() answers no product', () => {
    let thrown: unknown;

    beforeAll(async () => {
      productServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await findProductOrThrow(
          productServiceClientMock as unknown as ProductServiceClient,
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw a product-not-found ProblemError', () => {
      expect(thrown).toStrictEqual(new ProblemError('product-not-found'));
    });
  });

  describe('when called, and productServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      productServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findProductOrThrow(
          productServiceClientMock as unknown as ProductServiceClient,
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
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
