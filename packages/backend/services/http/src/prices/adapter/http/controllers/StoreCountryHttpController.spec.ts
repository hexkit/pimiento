import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata } from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type Currency,
  type CurrencyFindQuery,
  type CurrencyServiceClient,
  type FindManyCurrencyResponse,
  type FindManyPriceRegionCountryResponse,
  type FindManyPriceRegionResponse,
  type PriceRegion,
  type PriceRegionCountry,
  type PriceRegionCountryFindQuery,
  type PriceRegionCountryServiceClient,
  type PriceRegionFindQuery,
  type PriceRegionServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  type FindOneStoreResponse,
  type StoreFindQuery,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { buildHttpCurrency } from '../calculations/buildHttpCurrency.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { StoreCountryHttpController } from './StoreCountryHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const EURO_FIXTURE: Currency = { ...PriceFixtures.anyCurrency, code: 'eur' };
const POUND_FIXTURE: Currency = { ...PriceFixtures.anyCurrency, code: 'gbp' };
const POUND_REGION_FIXTURE: PriceRegion = {
  ...PriceFixtures.anyPriceRegion,
  currencyCode: 'gbp',
  id: '80000000-0000-4000-8000-000000000002',
};
const BRITISH_COUNTRY_FIXTURE: PriceRegionCountry = {
  countryCode: 'GB',
  id: '90000000-0000-4000-8000-000000000003',
  regionId: POUND_REGION_FIXTURE.id,
};

describe(StoreCountryHttpController, () => {
  let findManyCurrencyMock: Mock<
    GrpcUnaryMethod<CurrencyFindQuery, FindManyCurrencyResponse>
  >;
  let findManyPriceRegionCountryMock: Mock<
    GrpcUnaryMethod<
      PriceRegionCountryFindQuery,
      FindManyPriceRegionCountryResponse
    >
  >;
  let findManyPriceRegionMock: Mock<
    GrpcUnaryMethod<PriceRegionFindQuery, FindManyPriceRegionResponse>
  >;
  let findOneStoreMock: Mock<
    GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>
  >;
  let storeCountryHttpController: StoreCountryHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    findManyCurrencyMock = vitest.fn();
    findManyPriceRegionCountryMock = vitest.fn();
    findManyPriceRegionMock = vitest.fn();
    findOneStoreMock = vitest.fn();

    storeCountryHttpController = new StoreCountryHttpController(
      { findMany: findManyCurrencyMock } as unknown as CurrencyServiceClient,
      {
        findMany: findManyPriceRegionCountryMock,
      } as unknown as PriceRegionCountryServiceClient,
      {
        findMany: findManyPriceRegionMock,
      } as unknown as PriceRegionServiceClient,
      { findOne: findOneStoreMock } as unknown as StoreServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.listStoreCountries', () => {
    describe('when called, and the store has two price regions', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyPriceRegionCountryMock.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegionCountries: [
              ...PriceFixtures.anyPriceRegionCountries,
              BRITISH_COUNTRY_FIXTURE,
            ],
          }),
        );
        findManyPriceRegionMock.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegions: [PriceFixtures.anyPriceRegion, POUND_REGION_FIXTURE],
          }),
        );
        findManyCurrencyMock.mockImplementationOnce(
          answerGrpcUnaryWith({ currencies: [EURO_FIXTURE, POUND_FIXTURE] }),
        );

        result = await storeCountryHttpController.listStoreCountries(
          StoreFixtures.any.id,
          { countryCodes: ['ES', 'FR', 'GB'], page: 2, pageSize: 3 },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the page of countries of the store with the deadline', () => {
        expect(findManyPriceRegionCountryMock).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              countryCodes: ['ES', 'FR', 'GB'],
              regionIds: [],
              storeIds: [StoreFixtures.any.id],
            },
            pagination: { page: 2, pageSize: 3 },
          },
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should find each price region once with the deadline', () => {
        expect(findManyPriceRegionMock).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [PriceFixtures.anyPriceRegion.id, POUND_REGION_FIXTURE.id],
              storeIds: [],
            },
          },
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should find each currency once with the deadline', () => {
        expect(findManyCurrencyMock).toHaveBeenCalledExactlyOnceWith(
          { filters: { codes: ['eur', 'gbp'] } },
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return each country with its currency, without its price region', () => {
        expect(result).toStrictEqual({
          hasNextPage: true,
          items: [
            { countryCode: 'ES', currency: buildHttpCurrency(EURO_FIXTURE) },
            { countryCode: 'FR', currency: buildHttpCurrency(EURO_FIXTURE) },
            { countryCode: 'GB', currency: buildHttpCurrency(POUND_FIXTURE) },
          ],
          page: 2,
          pageSize: 3,
        });
      });
    });

    describe.each<[string, PriceRegion[]]>([
      ['no price region is found', []],
      ['its currency is not found', [PriceFixtures.anyPriceRegion]],
    ])(
      'when called, and %s because it was deleted meanwhile',
      (_: string, priceRegionsFixture: PriceRegion[]) => {
        let result: unknown;

        beforeAll(async () => {
          findManyPriceRegionCountryMock.mockImplementationOnce(
            answerGrpcUnaryWith({
              priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
            }),
          );
          findManyPriceRegionMock.mockImplementationOnce(
            answerGrpcUnaryWith({ priceRegions: priceRegionsFixture }),
          );
          findManyCurrencyMock.mockImplementation(
            answerGrpcUnaryWith({ currencies: [] }),
          );

          result = await storeCountryHttpController.listStoreCountries(
            StoreFixtures.any.id,
            { pageSize: PriceFixtures.anyPriceRegionCountries.length },
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should leave its countries out and still have a next page', () => {
          expect(result).toStrictEqual({
            hasNextPage: true,
            items: [],
            page: 1,
            pageSize: PriceFixtures.anyPriceRegionCountries.length,
          });
        });
      },
    );

    describe('when called, and the store serves no country', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyPriceRegionCountryMock.mockImplementationOnce(
          answerGrpcUnaryWith({ priceRegionCountries: [] }),
        );
        findOneStoreMock.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        result = await storeCountryHttpController.listStoreCountries(
          StoreFixtures.any.id,
          { countryCodes: 'FR' },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not find price regions', () => {
        expect(findManyPriceRegionMock).not.toHaveBeenCalled();
      });

      it('should return an empty page', () => {
        expect(result).toStrictEqual({
          hasNextPage: false,
          items: [],
          page: 1,
          pageSize: 10,
        });
      });
    });

    describe('when called, and the store does not exist', () => {
      let thrown: unknown;

      beforeAll(async () => {
        findManyPriceRegionCountryMock.mockImplementationOnce(
          answerGrpcUnaryWith({ priceRegionCountries: [] }),
        );
        findOneStoreMock.mockImplementationOnce(answerGrpcUnaryWith({}));

        try {
          await storeCountryHttpController.listStoreCountries(
            StoreFixtures.any.id,
            {},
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
  });
});
