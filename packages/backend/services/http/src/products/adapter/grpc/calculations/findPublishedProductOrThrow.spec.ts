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
  type FindOnePublishedProductResponse,
  type PublishedProductFindQuery,
  type PublishedProductServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { PublishedProductFixtures } from '../../http/fixtures/PublishedProductFixtures.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../data/productGrpcTimeoutMilliseconds.js';
import { findPublishedProductOrThrow } from './findPublishedProductOrThrow.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PublishedProductServiceClientMock {
  findOne: Mock<
    GrpcUnaryMethod<PublishedProductFindQuery, FindOnePublishedProductResponse>
  >;
}

describe(findPublishedProductOrThrow, () => {
  let publishedProductServiceClientMock: PublishedProductServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    publishedProductServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and publishedProductServiceClient.findOne() answers a product', () => {
    let result: unknown;

    beforeAll(async () => {
      publishedProductServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({
          publishedProduct: PublishedProductFixtures.any,
        }),
      );

      result = await findPublishedProductOrThrow(
        publishedProductServiceClientMock as unknown as PublishedProductServiceClient,
        PublishedProductFixtures.any.storeId,
        PublishedProductFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call publishedProductServiceClient.findOne() with the deadline', () => {
      expect(
        publishedProductServiceClientMock.findOne,
      ).toHaveBeenCalledExactlyOnceWith(
        {
          filters: {
            ids: [PublishedProductFixtures.any.id],
            storeIds: [PublishedProductFixtures.any.storeId],
          },
        },
        new Metadata(),
        { deadline: NOW_MILLISECONDS + PRODUCT_GRPC_TIMEOUT_MILLISECONDS },
        expect.any(Function),
      );
    });

    it('should return the product', () => {
      expect(result).toStrictEqual(PublishedProductFixtures.any);
    });
  });

  describe('when called, and publishedProductServiceClient.findOne() answers no product', () => {
    let thrown: unknown;

    beforeAll(async () => {
      publishedProductServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await findPublishedProductOrThrow(
          publishedProductServiceClientMock as unknown as PublishedProductServiceClient,
          PublishedProductFixtures.any.storeId,
          PublishedProductFixtures.any.id,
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

  describe('when called, and publishedProductServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      publishedProductServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findPublishedProductOrThrow(
          publishedProductServiceClientMock as unknown as PublishedProductServiceClient,
          PublishedProductFixtures.any.storeId,
          PublishedProductFixtures.any.id,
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
