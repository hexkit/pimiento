import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreCountryCurrencies } from '../../domain/models/StoreCountryCurrencies.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { type PriceDirectoryOutputPort } from '../ports/PriceDirectoryOutputPort.js';
import { CountryCurrencyFinder } from './CountryCurrencyFinder.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CountryCurrencyFinder, () => {
  let priceDirectoryOutputPortMock: Mocked<PriceDirectoryOutputPort>;
  let countryCurrencyFinder: CountryCurrencyFinder;

  beforeAll(() => {
    priceDirectoryOutputPortMock = {
      findCurrencies: vitest.fn(),
      findPriceRegionCountries: vitest.fn(),
      findPriceRegions: vitest.fn(),
      findPrices: vitest.fn(),
    };
    countryCurrencyFinder = new CountryCurrencyFinder(
      priceDirectoryOutputPortMock,
    );
  });

  describe('.findOne', () => {
    describe('having a country in a price region', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPriceRegionCountries.mockResolvedValueOnce(
            [{ countryCode: 'ES', regionId: 'region' }],
          );
          priceDirectoryOutputPortMock.findPriceRegions.mockResolvedValueOnce([
            {
              currencyCode: 'eur',
              id: 'region',
              pricesIncludeTax: true,
              storeId: 'store',
            },
          ]);
          priceDirectoryOutputPortMock.findCurrencies.mockResolvedValueOnce([
            { code: 'eur', decimalDigits: 2 },
          ]);
          result = await countryCurrencyFinder.findOne(
            { countryCode: 'ES', storeId: 'store' },
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the country of the store', () => {
          expect(
            priceDirectoryOutputPortMock.findPriceRegionCountries,
          ).toHaveBeenCalledExactlyOnceWith(
            ['ES'],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        it('should find its price region', () => {
          expect(
            priceDirectoryOutputPortMock.findPriceRegions,
          ).toHaveBeenCalledExactlyOnceWith(['region'], DEADLINE_FIXTURE);
        });

        it('should find the currency of the price region', () => {
          expect(
            priceDirectoryOutputPortMock.findCurrencies,
          ).toHaveBeenCalledExactlyOnceWith(['eur'], DEADLINE_FIXTURE);
        });

        it('should return the currency', () => {
          expect(result).toStrictEqual(PriceFixtures.anyCurrency);
        });
      });
    });

    describe('having a country in no price region', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPriceRegionCountries.mockResolvedValueOnce(
            [],
          );
          priceDirectoryOutputPortMock.findPriceRegions.mockResolvedValueOnce(
            [],
          );
          priceDirectoryOutputPortMock.findCurrencies.mockResolvedValueOnce([]);
          result = await countryCurrencyFinder.findOne(
            { countryCode: 'ES', storeId: 'store' },
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a price region that was deleted meanwhile', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPriceRegionCountries.mockResolvedValueOnce(
            [{ countryCode: 'ES', regionId: 'region' }],
          );
          priceDirectoryOutputPortMock.findPriceRegions.mockResolvedValueOnce(
            [],
          );
          priceDirectoryOutputPortMock.findCurrencies.mockResolvedValueOnce([]);
          result = await countryCurrencyFinder.findOne(
            { countryCode: 'ES', storeId: 'store' },
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a currency that is gone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPriceRegionCountries.mockResolvedValueOnce(
            [{ countryCode: 'ES', regionId: 'region' }],
          );
          priceDirectoryOutputPortMock.findPriceRegions.mockResolvedValueOnce([
            {
              currencyCode: 'eur',
              id: 'region',
              pricesIncludeTax: true,
              storeId: 'store',
            },
          ]);
          priceDirectoryOutputPortMock.findCurrencies.mockResolvedValueOnce([]);
          result = await countryCurrencyFinder.findOne(
            { countryCode: 'ES', storeId: 'store' },
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having two stores that serve the same country', () => {
      describe('when called', () => {
        let result: StoreCountryCurrencies;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPriceRegionCountries.mockResolvedValueOnce(
            [
              { countryCode: 'ES', regionId: 'region' },
              { countryCode: 'ES', regionId: 'other-region' },
            ],
          );
          priceDirectoryOutputPortMock.findPriceRegions.mockResolvedValueOnce([
            {
              currencyCode: 'eur',
              id: 'region',
              pricesIncludeTax: true,
              storeId: 'store',
            },
            {
              currencyCode: 'usd',
              id: 'other-region',
              pricesIncludeTax: false,
              storeId: 'other-store',
            },
          ]);
          priceDirectoryOutputPortMock.findCurrencies.mockResolvedValueOnce([
            { code: 'eur', decimalDigits: 2 },
            { code: 'usd', decimalDigits: 2 },
          ]);

          result = await countryCurrencyFinder.findMany(
            [
              { countryCode: 'ES', storeId: 'store' },
              { countryCode: 'ES', storeId: 'other-store' },
            ],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask for both at once', () => {
          expect(
            priceDirectoryOutputPortMock.findPriceRegionCountries,
          ).toHaveBeenCalledExactlyOnceWith(
            ['ES'],
            ['store', 'other-store'],
            DEADLINE_FIXTURE,
          );
        });

        it('should return the currency of each store', () => {
          expect(
            ['store', 'other-store'].map(
              (storeId: string): string | undefined =>
                result.find({ countryCode: 'ES', storeId })?.code,
            ),
          ).toStrictEqual(['eur', 'usd']);
        });
      });
    });
  });
});
