import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CurrencyServiceClient,
  type PriceRegionCountryServiceClient,
  type PriceRegionServiceClient,
  type PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import { PriceServiceUnavailableError } from '../../../application/models/PriceServiceUnavailableError.js';
import { PriceDirectoryGrpcAdapter } from './PriceDirectoryGrpcAdapter.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

const PRICE_SET_IDS_FIXTURE: string[] = Array.from(
  { length: 501 },
  (_: unknown, index: number): string => String(index),
);

type UnaryCallback = (error: Error | null, response?: unknown) => void;

function answer(
  error: Error | null,
  response?: unknown,
): (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: UnaryCallback,
  ): object => {
    callback(error, response);

    return {};
  };
}

function readRequests(findManyMock: ReturnType<typeof vitest.fn>): unknown[] {
  return findManyMock.mock.calls.map(
    ([request]: unknown[]): unknown => request,
  );
}

describe(PriceDirectoryGrpcAdapter, () => {
  let currencyServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionCountryServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let priceServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let priceDirectoryGrpcAdapter: PriceDirectoryGrpcAdapter;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    currencyServiceClientFindManyMock = vitest.fn();
    priceRegionCountryServiceClientFindManyMock = vitest.fn();
    priceRegionServiceClientFindManyMock = vitest.fn();
    priceServiceClientFindManyMock = vitest.fn();
    priceDirectoryGrpcAdapter = new PriceDirectoryGrpcAdapter(
      {
        findMany: currencyServiceClientFindManyMock,
      } as unknown as CurrencyServiceClient,
      {
        findMany: priceRegionCountryServiceClientFindManyMock,
      } as unknown as PriceRegionCountryServiceClient,
      {
        findMany: priceRegionServiceClientFindManyMock,
      } as unknown as PriceRegionServiceClient,
      {
        findMany: priceServiceClientFindManyMock,
      } as unknown as PriceServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.findCurrencies', () => {
    describe('having no codes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findCurrencies(
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(readRequests(currencyServiceClientFindManyMock)).toStrictEqual(
            [],
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a code', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          currencyServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              currencies: [
                {
                  code: 'eur',
                  decimalDigits: 2,
                  id: 'currency',
                  name: 'Euro',
                  nativeSymbol: '€',
                  symbol: '€',
                },
              ],
            }),
          );
          result = await priceDirectoryGrpcAdapter.findCurrencies(
            ['eur'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(readRequests(currencyServiceClientFindManyMock)).toStrictEqual(
            [{ filters: { codes: ['eur'] } }],
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([{ code: 'eur', decimalDigits: 2 }]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          currencyServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await priceDirectoryGrpcAdapter.findCurrencies(
              ['eur'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceServiceUnavailableError', () => {
          expect(PriceServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findPriceRegionCountries', () => {
    describe('having no country codes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findPriceRegionCountries(
            [],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(priceRegionCountryServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no store ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findPriceRegionCountries(
            ['ES'],
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(priceRegionCountryServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a country and a store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionCountryServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              priceRegionCountries: [
                { countryCode: 'ES', id: 'country', regionId: 'region' },
              ],
            }),
          );
          result = await priceDirectoryGrpcAdapter.findPriceRegionCountries(
            ['ES'],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(priceRegionCountryServiceClientFindManyMock),
          ).toStrictEqual([
            {
              filters: {
                countryCodes: ['ES'],
                regionIds: [],
                storeIds: ['store'],
              },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            { countryCode: 'ES', regionId: 'region' },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceRegionCountryServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await priceDirectoryGrpcAdapter.findPriceRegionCountries(
              ['ES'],
              ['store'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceServiceUnavailableError', () => {
          expect(PriceServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findPriceRegions', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findPriceRegions(
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(priceRegionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              priceRegions: [
                {
                  currencyCode: 'eur',
                  id: 'region',
                  name: 'Iberia',
                  pricesIncludeTax: true,
                  storeId: 'store',
                },
              ],
            }),
          );
          result = await priceDirectoryGrpcAdapter.findPriceRegions(
            ['region'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(priceRegionServiceClientFindManyMock),
          ).toStrictEqual([{ filters: { ids: ['region'], storeIds: [] } }]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              currencyCode: 'eur',
              id: 'region',
              pricesIncludeTax: true,
              storeId: 'store',
            },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceRegionServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await priceDirectoryGrpcAdapter.findPriceRegions(
              ['region'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceServiceUnavailableError', () => {
          expect(PriceServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findPrices', () => {
    describe('having no price set ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findPrices(
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(readRequests(priceServiceClientFindManyMock)).toStrictEqual(
            [],
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having more price set ids than one call takes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceServiceClientFindManyMock
            .mockImplementationOnce(
              answer(null, {
                prices: [
                  {
                    currencyCode: 'eur',
                    decimals: 2,
                    id: 'price',
                    priceSetId: '0',
                    value: 1050n,
                  },
                ],
              }),
            )
            .mockImplementationOnce(answer(null, { prices: [] }));
          result = await priceDirectoryGrpcAdapter.findPrices(
            PRICE_SET_IDS_FIXTURE,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(readRequests(priceServiceClientFindManyMock)).toStrictEqual([
            { filters: { priceSetIds: PRICE_SET_IDS_FIXTURE.slice(0, 500) } },
            { filters: { priceSetIds: ['500'] } },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            { currencyCode: 'eur', decimals: 2, priceSetId: '0', value: 1050n },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await priceDirectoryGrpcAdapter.findPrices(
              ['set'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceServiceUnavailableError', () => {
          expect(PriceServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
