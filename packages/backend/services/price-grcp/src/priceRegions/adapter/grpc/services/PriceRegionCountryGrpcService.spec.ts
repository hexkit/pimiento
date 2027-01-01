import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type PriceRegionCountry,
  type PriceRegionCountryFindFilters,
  type PriceRegionCountryFindQuery,
  type PriceRegionCountryManagementInputPort,
} from '@pimiento/backend-price-application';
import { type PriceRegionCountryFindQuery as PriceRegionCountryFindQueryMessage } from '@pimiento/backend-price-currency-grpc';

import { PriceRegionCountryGrpcService } from './PriceRegionCountryGrpcService.js';

const NO_FILTERS_FIXTURE: PriceRegionCountryFindFilters = {
  countryCodes: undefined,
  regionIds: undefined,
  storeIds: undefined,
};

describe(PriceRegionCountryGrpcService, () => {
  let priceRegionCountryFixture: PriceRegionCountry;
  let priceRegionCountryManagementInputPortMock: Mocked<
    Pick<PriceRegionCountryManagementInputPort, 'findMany' | 'findOne'>
  >;
  let priceRegionCountryGrpcService: PriceRegionCountryGrpcService;

  beforeAll(() => {
    priceRegionCountryFixture = {
      countryCode: 'ES',
      id: '90000000-0000-4000-8000-000000000001',
      regionId: '80000000-0000-4000-8000-000000000001',
    };
    priceRegionCountryManagementInputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    priceRegionCountryGrpcService = new PriceRegionCountryGrpcService(
      priceRegionCountryManagementInputPortMock as unknown as PriceRegionCountryManagementInputPort,
    );
  });

  describe('.findMany', () => {
    describe.each<
      [string, PriceRegionCountryFindQueryMessage, PriceRegionCountryFindQuery]
    >([
      [
        'no filters',
        {},
        { filters: NO_FILTERS_FIXTURE, pagination: undefined },
      ],
      [
        'empty lists and an empty pagination',
        {
          filters: { countryCodes: [], regionIds: [], storeIds: [] },
          pagination: {},
        },
        {
          filters: NO_FILTERS_FIXTURE,
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            countryCodes: ['ES'],
            regionIds: ['region-id'],
            storeIds: ['store-id'],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            countryCodes: ['ES'],
            regionIds: ['region-id'],
            storeIds: ['store-id'],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: PriceRegionCountryFindQueryMessage,
        expectedQuery: PriceRegionCountryFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            priceRegionCountryManagementInputPortMock.findMany.mockResolvedValueOnce(
              [priceRegionCountryFixture],
            );

            result = await priceRegionCountryGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionCountryManagementInputPort.findMany()', () => {
            expect(
              priceRegionCountryManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the price region countries', () => {
            expect(result).toStrictEqual({
              priceRegionCountries: [priceRegionCountryFixture],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe('when called, and priceRegionCountryManagementInputPort.findOne() returns a price region country', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionCountryManagementInputPortMock.findOne.mockResolvedValueOnce(
          priceRegionCountryFixture,
        );

        result = await priceRegionCountryGrpcService.findOne({
          request: {
            filters: {
              countryCodes: [],
              regionIds: [priceRegionCountryFixture.regionId],
              storeIds: [],
            },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionCountryManagementInputPort.findOne()', () => {
        expect(
          priceRegionCountryManagementInputPortMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            ...NO_FILTERS_FIXTURE,
            regionIds: [priceRegionCountryFixture.regionId],
          },
          pagination: undefined,
        });
      });

      it('should return the price region country', () => {
        expect(result).toStrictEqual({
          priceRegionCountry: priceRegionCountryFixture,
        });
      });
    });

    describe('when called, and priceRegionCountryManagementInputPort.findOne() returns null', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionCountryManagementInputPortMock.findOne.mockResolvedValueOnce(
          null,
        );

        result = await priceRegionCountryGrpcService.findOne({
          request: {
            filters: {
              countryCodes: [],
              regionIds: [priceRegionCountryFixture.regionId],
              storeIds: [],
            },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });
});
