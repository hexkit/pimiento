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
  type FindOneFulfillmentSetResponse,
  type FulfillmentSetFindQuery,
  type FulfillmentSetServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { FulfillmentFixtures } from '../../http/fixtures/FulfillmentFixtures.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../data/fulfillmentGrpcTimeoutMilliseconds.js';
import { findFulfillmentSetOrThrow } from './findFulfillmentSetOrThrow.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface FulfillmentSetServiceClientMock {
  findOne: Mock<
    GrpcUnaryMethod<FulfillmentSetFindQuery, FindOneFulfillmentSetResponse>
  >;
}

describe(findFulfillmentSetOrThrow, () => {
  let fulfillmentSetServiceClientMock: FulfillmentSetServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    fulfillmentSetServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and fulfillmentSetServiceClient.findOne() answers a fulfillment set', () => {
    let result: unknown;

    beforeAll(async () => {
      fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({
          fulfillmentSet: FulfillmentFixtures.anyFulfillmentSet,
        }),
      );

      result = await findFulfillmentSetOrThrow(
        fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
        FulfillmentFixtures.anyFulfillmentSet.storeId,
        FulfillmentFixtures.anyFulfillmentSet.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fulfillmentSetServiceClient.findOne() with the deadline', () => {
      expect(
        fulfillmentSetServiceClientMock.findOne,
      ).toHaveBeenCalledExactlyOnceWith(
        {
          filters: {
            ids: [FulfillmentFixtures.anyFulfillmentSet.id],
            stockLocationIds: [],
            storeIds: [FulfillmentFixtures.anyFulfillmentSet.storeId],
          },
        },
        new Metadata(),
        { deadline: NOW_MILLISECONDS + FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS },
        expect.any(Function),
      );
    });

    it('should return the fulfillment set', () => {
      expect(result).toStrictEqual(FulfillmentFixtures.anyFulfillmentSet);
    });
  });

  describe('when called, and fulfillmentSetServiceClient.findOne() answers no fulfillment set', () => {
    let thrown: unknown;

    beforeAll(async () => {
      fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await findFulfillmentSetOrThrow(
          fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw a fulfillment-set-not-found ProblemError', () => {
      expect(thrown).toStrictEqual(
        new ProblemError('fulfillment-set-not-found'),
      );
    });
  });

  describe('when called, and fulfillmentSetServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      fulfillmentSetServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findFulfillmentSetOrThrow(
          fulfillmentSetServiceClientMock as unknown as FulfillmentSetServiceClient,
          FulfillmentFixtures.anyFulfillmentSet.storeId,
          FulfillmentFixtures.anyFulfillmentSet.id,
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
