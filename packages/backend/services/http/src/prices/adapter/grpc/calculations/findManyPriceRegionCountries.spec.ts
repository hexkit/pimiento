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
  type FindManyPriceRegionCountryResponse,
  type PriceRegionCountryFindQuery,
  type PriceRegionCountryServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { PriceFixtures } from '../../http/fixtures/PriceFixtures.js';
import { findManyPriceRegionCountries } from './findManyPriceRegionCountries.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PriceRegionCountryServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<
      PriceRegionCountryFindQuery,
      FindManyPriceRegionCountryResponse
    >
  >;
}

describe(findManyPriceRegionCountries, () => {
  let priceRegionCountryServiceClientMock: PriceRegionCountryServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    priceRegionCountryServiceClientMock = { findMany: vitest.fn() };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('having no price region identifiers', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findManyPriceRegionCountries(
          priceRegionCountryServiceClientMock as unknown as PriceRegionCountryServiceClient,
          [],
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call priceRegionCountryServiceClient.findMany()', () => {
        expect(
          priceRegionCountryServiceClientMock.findMany,
        ).not.toHaveBeenCalled();
      });

      it('should return no price region countries', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });

  describe('having a price region identifier', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionCountryServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
          }),
        );

        result = await findManyPriceRegionCountries(
          priceRegionCountryServiceClientMock as unknown as PriceRegionCountryServiceClient,
          [PriceFixtures.anyPriceRegion.id],
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionCountryServiceClient.findMany() with the deadline', () => {
        expect(
          priceRegionCountryServiceClientMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              countryCodes: [],
              regionIds: [PriceFixtures.anyPriceRegion.id],
              storeIds: [],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the price region countries', () => {
        expect(result).toStrictEqual(PriceFixtures.anyPriceRegionCountries);
      });
    });

    describe('when called, and priceRegionCountryServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceDatabaseUnavailable;

        priceRegionCountryServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await findManyPriceRegionCountries(
            priceRegionCountryServiceClientMock as unknown as PriceRegionCountryServiceClient,
            [PriceFixtures.anyPriceRegion.id],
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
