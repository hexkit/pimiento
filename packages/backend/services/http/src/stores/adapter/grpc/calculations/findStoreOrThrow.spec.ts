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
import { StoreFixtures } from '../../http/fixtures/StoreFixtures.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';
import { findStoreOrThrow } from './findStoreOrThrow.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface StoreServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>>;
}

describe(findStoreOrThrow, () => {
  let storeServiceClientMock: StoreServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    storeServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and storeServiceClient.findOne() answers a store', () => {
    let result: unknown;

    beforeAll(async () => {
      storeServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({ store: StoreFixtures.any }),
      );

      result = await findStoreOrThrow(
        storeServiceClientMock as unknown as StoreServiceClient,
        StoreFixtures.any.id,
      );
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

    it('should return the store', () => {
      expect(result).toStrictEqual(StoreFixtures.any);
    });
  });

  describe('when called, and storeServiceClient.findOne() answers no store', () => {
    let thrown: unknown;

    beforeAll(async () => {
      storeServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await findStoreOrThrow(
          storeServiceClientMock as unknown as StoreServiceClient,
          StoreFixtures.any.id,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw a store-not-found ProblemError', () => {
      expect(thrown).toStrictEqual(new ProblemError('store-not-found'));
    });
  });

  describe('when called, and storeServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      storeServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findStoreOrThrow(
          storeServiceClientMock as unknown as StoreServiceClient,
          StoreFixtures.any.id,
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
