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
  type FindManyPriceResponse,
  type PriceFindQuery,
  type PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { PriceFixtures } from '../../http/fixtures/PriceFixtures.js';
import { findManyPrices } from './findManyPrices.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PriceServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<PriceFindQuery, FindManyPriceResponse>>;
}

describe(findManyPrices, () => {
  let priceServiceClientMock: PriceServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    priceServiceClientMock = { findMany: vitest.fn() };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('having no price set identifiers', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findManyPrices(
          priceServiceClientMock as unknown as PriceServiceClient,
          [],
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call priceServiceClient.findMany()', () => {
        expect(priceServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should return no prices', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });

  describe('having a price set identifier', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
        );

        result = await findManyPrices(
          priceServiceClientMock as unknown as PriceServiceClient,
          [PriceFixtures.anyPrice.priceSetId],
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceServiceClient.findMany() with the deadline', () => {
        expect(priceServiceClientMock.findMany).toHaveBeenCalledExactlyOnceWith(
          { filters: { priceSetIds: [PriceFixtures.anyPrice.priceSetId] } },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the prices', () => {
        expect(result).toStrictEqual([PriceFixtures.anyPrice]);
      });
    });

    describe('when called, and priceServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceDatabaseUnavailable;

        priceServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await findManyPrices(
            priceServiceClientMock as unknown as PriceServiceClient,
            [PriceFixtures.anyPrice.priceSetId],
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
