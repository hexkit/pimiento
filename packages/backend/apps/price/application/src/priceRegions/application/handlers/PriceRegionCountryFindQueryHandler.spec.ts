import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryFixtures } from '../fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.js';
import { type PriceRegionCountryFindFilters } from '../models/PriceRegionCountryFindFilters.js';
import { PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';
import { PriceRegionFindQueryInvalidError } from '../models/PriceRegionFindQueryInvalidError.js';
import { type PriceRegionCountryPersistenceOutputPort } from '../ports/PriceRegionCountryPersistenceOutputPort.js';
import { PriceRegionCountryFindQueryHandler } from './PriceRegionCountryFindQueryHandler.js';

describe(PriceRegionCountryFindQueryHandler, () => {
  let priceRegionCountryPersistenceOutputPortMock: Mocked<PriceRegionCountryPersistenceOutputPort>;
  let priceRegionCountryFindQueryHandler: PriceRegionCountryFindQueryHandler;

  beforeAll(() => {
    priceRegionCountryPersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    priceRegionCountryFindQueryHandler = new PriceRegionCountryFindQueryHandler(
      priceRegionCountryPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<
      [string, PriceRegionCountryFindQuery, PriceRegionCountryFindQuery]
    >([
      [
        'no filters',
        new PriceRegionCountryFindQuery({ filters: {} }),
        new PriceRegionCountryFindQuery({ filters: {} }),
      ],
      [
        'a pagination',
        new PriceRegionCountryFindQuery({
          filters: {},
          pagination: { page: 2, pageSize: 5 },
        }),
        new PriceRegionCountryFindQuery({
          filters: {},
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'regionIds, one of them not a UUID',
        new PriceRegionCountryFindQuery({
          filters: {
            regionIds: ['not-a-uuid', PriceRegionCountryFixtures.any.regionId],
          },
        }),
        new PriceRegionCountryFindQuery({
          filters: { regionIds: [PriceRegionCountryFixtures.any.regionId] },
        }),
      ],
      [
        'countryCodes and storeIds, one of them not a UUID',
        new PriceRegionCountryFindQuery({
          filters: {
            countryCodes: ['ES'],
            storeIds: ['not-a-uuid', PriceRegionFixtures.any.storeId],
          },
        }),
        new PriceRegionCountryFindQuery({
          filters: {
            countryCodes: ['ES'],
            storeIds: [PriceRegionFixtures.any.storeId],
          },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: PriceRegionCountryFindQuery,
        expectedQuery: PriceRegionCountryFindQuery,
      ) => {
        describe('when called', () => {
          let priceRegionCountriesFixture: PriceRegionCountry[];
          let result: unknown;

          beforeAll(async () => {
            priceRegionCountriesFixture = [PriceRegionCountryFixtures.any];

            priceRegionCountryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              priceRegionCountriesFixture,
            );

            result =
              await priceRegionCountryFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionCountryPersistenceOutputPort.findMany()', () => {
            expect(
              priceRegionCountryPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(priceRegionCountriesFixture);
          });
        });
      },
    );

    describe.each<[string, PriceRegionCountryFindFilters]>([
      ['regionIds', { regionIds: ['not-a-uuid'] }],
      ['storeIds', { countryCodes: ['ES'], storeIds: ['not-a-uuid'] }],
    ])(
      'having only %s that are not UUIDs',
      (_: string, filtersFixture: PriceRegionCountryFindFilters) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            result = await priceRegionCountryFindQueryHandler.handle(
              new PriceRegionCountryFindQuery({
                filters: filtersFixture,
              }),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call priceRegionCountryPersistenceOutputPort.findMany()', () => {
            expect(
              priceRegionCountryPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });

          it('should return an empty list', () => {
            expect(result).toStrictEqual([]);
          });
        });
      },
    );

    describe('having an invalid pagination', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await priceRegionCountryFindQueryHandler.handle(
              new PriceRegionCountryFindQuery({
                filters: {},
                pagination: { page: 0, pageSize: 5 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceRegionFindQueryInvalidError', () => {
          expect(PriceRegionFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call priceRegionCountryPersistenceOutputPort.findMany()', () => {
          expect(
            priceRegionCountryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
