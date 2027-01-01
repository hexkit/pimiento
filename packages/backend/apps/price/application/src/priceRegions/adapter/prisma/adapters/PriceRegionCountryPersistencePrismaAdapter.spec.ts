import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PriceRegionCountry as PrismaPriceRegionCountry,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { PriceRegionCountryFixtures } from '../../../application/fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from '../../../application/fixtures/PriceRegionFixtures.js';
import { PriceRegionCountryFindQuery } from '../../../application/models/PriceRegionCountryFindQuery.js';
import { PriceRegionPersistenceUnavailableError } from '../../../application/models/PriceRegionPersistenceUnavailableError.js';
import { type PriceRegionCountry } from '../../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryPersistencePrismaAdapter } from './PriceRegionCountryPersistencePrismaAdapter.js';

function priceRegionCountryRow(
  priceRegionCountry: PriceRegionCountry,
): PrismaPriceRegionCountry {
  return {
    country_code: priceRegionCountry.countryCode,
    id: priceRegionCountry.id,
    region_id: priceRegionCountry.regionId,
    store_id: PriceRegionFixtures.any.storeId,
  };
}

describe(PriceRegionCountryPersistencePrismaAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let queryFixture: PriceRegionCountryFindQuery;
  let priceRegionCountryPersistencePrismaAdapter: PriceRegionCountryPersistencePrismaAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();
    queryFixture = new PriceRegionCountryFindQuery({
      filters: { regionIds: [PriceRegionCountryFixtures.any.regionId] },
    });

    priceRegionCountryPersistencePrismaAdapter =
      new PriceRegionCountryPersistencePrismaAdapter({
        priceRegionCountry: { findMany: findManyMock },
      } as unknown as PrismaClient);
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyMock.mockResolvedValueOnce([
          priceRegionCountryRow(PriceRegionCountryFixtures.any),
        ]);

        result =
          await priceRegionCountryPersistencePrismaAdapter.findMany(
            queryFixture,
          );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionCountry.findMany()', () => {
        expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
          orderBy: [{ country_code: 'asc' }, { id: 'asc' }],
          where: {
            region_id: { in: [PriceRegionCountryFixtures.any.regionId] },
          },
        });
      });

      it('should return the price region countries', () => {
        expect(result).toStrictEqual([PriceRegionCountryFixtures.any]);
      });
    });

    describe('having a query with a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await priceRegionCountryPersistencePrismaAdapter.findMany(
            new PriceRegionCountryFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionCountry.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ country_code: 'asc' }, { id: 'asc' }],
            skip: 10,
            take: 5,
            where: {},
          });
        });
      });
    });

    describe('when called, and priceRegionCountry.findMany() rejects with an unavailable error', () => {
      let thrown: unknown;

      beforeAll(async () => {
        findManyMock.mockRejectedValueOnce(
          new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
            clientVersion: '7.10.1',
            code: 'P1001',
          }),
        );

        try {
          await priceRegionCountryPersistencePrismaAdapter.findMany(
            queryFixture,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw PriceRegionPersistenceUnavailableError', () => {
        expect(thrown).toBeInstanceOf(PriceRegionPersistenceUnavailableError);
      });
    });

    describe('when called, and priceRegionCountry.findMany() rejects with an unexpected error', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('error fixture');
        findManyMock.mockRejectedValueOnce(errorFixture);

        try {
          await priceRegionCountryPersistencePrismaAdapter.findMany(
            queryFixture,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, PriceRegionCountry[], PriceRegionCountry | null]>([
      [
        'a price region country',
        [PriceRegionCountryFixtures.any],
        PriceRegionCountryFixtures.any,
      ],
      ['no price region country', [], null],
    ])(
      'when called, and priceRegionCountry.findMany() returns %s',
      (
        _: string,
        priceRegionCountriesFixture: PriceRegionCountry[],
        expected: PriceRegionCountry | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce(
            priceRegionCountriesFixture.map(priceRegionCountryRow),
          );

          result =
            await priceRegionCountryPersistencePrismaAdapter.findOne(
              queryFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
