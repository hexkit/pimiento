import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { CurrencyNotFoundError } from '../../../../currencies/application/models/CurrencyNotFoundError.js';
import {
  type PriceRegion as PrismaPriceRegion,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { CreateManyPriceRegionCommandFixtures } from '../../../application/fixtures/CreateManyPriceRegionCommandFixtures.js';
import { PriceRegionCountryFixtures } from '../../../application/fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from '../../../application/fixtures/PriceRegionFixtures.js';
import { UpdatePriceRegionCommandFixtures } from '../../../application/fixtures/UpdatePriceRegionCommandFixtures.js';
import { DeleteManyPriceRegionCommand } from '../../../application/models/DeleteManyPriceRegionCommand.js';
import { PriceRegionCountryAlreadyUsedError } from '../../../application/models/PriceRegionCountryAlreadyUsedError.js';
import { PriceRegionFindQuery } from '../../../application/models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../../../application/models/PriceRegionNotFoundError.js';
import { PriceRegionPersistenceUnavailableError } from '../../../application/models/PriceRegionPersistenceUnavailableError.js';
import { type PriceRegion } from '../../../domain/models/PriceRegion.js';
import { PriceRegionPersistencePrismaAdapter } from './PriceRegionPersistencePrismaAdapter.js';

function buildForeignKeyError(
  index: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code: 'P2003',
    meta: { driverAdapterError: { cause: { constraint: { index } } } },
  });
}

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
  });
}

function buildPriceRegionRow(priceRegion: PriceRegion): PrismaPriceRegion {
  return {
    created_at: priceRegion.createdAt,
    currency_code: priceRegion.currencyCode,
    id: priceRegion.id,
    name: priceRegion.name,
    prices_include_tax: priceRegion.pricesIncludeTax,
    store_id: priceRegion.storeId,
    updated_at: priceRegion.updatedAt,
  };
}

describe(PriceRegionPersistencePrismaAdapter, () => {
  let priceRegionCountryCreateManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionCountryDeleteManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionCreateManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionDeleteManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionFindManyMock: ReturnType<typeof vitest.fn>;
  let priceRegionUpdateMock: ReturnType<typeof vitest.fn>;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let priceRegionPersistencePrismaAdapter: PriceRegionPersistencePrismaAdapter;

  beforeAll(() => {
    priceRegionCountryCreateManyMock = vitest.fn();
    priceRegionCountryDeleteManyMock = vitest.fn();
    priceRegionCreateManyMock = vitest.fn();
    priceRegionDeleteManyMock = vitest.fn();
    priceRegionFindManyMock = vitest.fn();
    priceRegionUpdateMock = vitest.fn();
    transactionMock = vitest.fn(
      async (
        callback: (transactionClient: unknown) => Promise<void>,
      ): Promise<void> =>
        callback({
          priceRegion: {
            createMany: priceRegionCreateManyMock,
            update: priceRegionUpdateMock,
          },
          priceRegionCountry: {
            createMany: priceRegionCountryCreateManyMock,
            deleteMany: priceRegionCountryDeleteManyMock,
          },
        }),
    );

    priceRegionPersistencePrismaAdapter =
      new PriceRegionPersistencePrismaAdapter({
        $transaction: transactionMock,
        priceRegion: {
          deleteMany: priceRegionDeleteManyMock,
          findMany: priceRegionFindManyMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having no price regions', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.createMany(
            CreateManyPriceRegionCommandFixtures.withNoPriceRegions,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not open a transaction', () => {
          expect(transactionMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a price region with no countries', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.createMany(
            CreateManyPriceRegionCommandFixtures.withNoCountries,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegion.createMany()', () => {
          expect(priceRegionCreateManyMock).toHaveBeenCalledTimes(1);
        });

        it('should not call priceRegionCountry.createMany()', () => {
          expect(priceRegionCountryCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having price regions with countries', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.createMany(
            CreateManyPriceRegionCommandFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should open one transaction', () => {
          expect(transactionMock).toHaveBeenCalledTimes(1);
        });

        it('should call priceRegion.createMany()', () => {
          expect(priceRegionCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                currency_code: PriceRegionFixtures.any.currencyCode,
                id: PriceRegionFixtures.any.id,
                name: PriceRegionFixtures.any.name,
                prices_include_tax: PriceRegionFixtures.any.pricesIncludeTax,
                store_id: PriceRegionFixtures.any.storeId,
              },
              {
                currency_code: PriceRegionFixtures.another.currencyCode,
                id: PriceRegionFixtures.another.id,
                name: PriceRegionFixtures.another.name,
                prices_include_tax:
                  PriceRegionFixtures.another.pricesIncludeTax,
                store_id: PriceRegionFixtures.another.storeId,
              },
            ],
          });
        });

        it('should call priceRegionCountry.createMany()', () => {
          expect(
            priceRegionCountryCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                country_code: PriceRegionCountryFixtures.any.countryCode,
                id: PriceRegionCountryFixtures.any.id,
                region_id: PriceRegionCountryFixtures.any.regionId,
                store_id: PriceRegionFixtures.any.storeId,
              },
              {
                country_code:
                  PriceRegionCountryFixtures.withCountryCodeFr.countryCode,
                id: PriceRegionCountryFixtures.withCountryCodeFr.id,
                region_id:
                  PriceRegionCountryFixtures.withCountryCodeFr.regionId,
                store_id: PriceRegionFixtures.any.storeId,
              },
            ],
          });
        });
      });

      describe.each<[string, Error, (error: unknown) => boolean]>([
        [
          'a store foreign key violation',
          buildForeignKeyError('PriceRegion_store_id_fkey'),
          (error: unknown): boolean => StoreNotFoundError.is(error),
        ],
        [
          'a currency foreign key violation',
          buildForeignKeyError('PriceRegion_currency_code_fkey'),
          (error: unknown): boolean => CurrencyNotFoundError.is(error),
        ],
        [
          'a foreign key violation without a constraint',
          buildKnownRequestError('P2003'),
          (error: unknown): boolean => CurrencyNotFoundError.is(error),
        ],
        [
          'an unavailable error',
          buildKnownRequestError('P1001'),
          (error: unknown): boolean =>
            PriceRegionPersistenceUnavailableError.is(error),
        ],
      ])(
        'when called, and priceRegion.createMany() rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            priceRegionCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await priceRegionPersistencePrismaAdapter.createMany(
                CreateManyPriceRegionCommandFixtures.any,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the application error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });

          it('should keep the cause', () => {
            expect(thrown).toMatchObject({ cause: errorFixture });
          });
        },
      );

      describe('when called, and priceRegionCountry.createMany() rejects with a unique constraint violation', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = buildKnownRequestError('P2002');
          priceRegionCountryCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await priceRegionPersistencePrismaAdapter.createMany(
              CreateManyPriceRegionCommandFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceRegionCountryAlreadyUsedError', () => {
          expect(PriceRegionCountryAlreadyUsedError.is(thrown)).toBe(true);
          expect(thrown).toMatchObject({ cause: errorFixture });
        });
      });

      describe('when called, and priceRegion.createMany() rejects with an unexpected error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('error fixture');
          priceRegionCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await priceRegionPersistencePrismaAdapter.createMany(
              CreateManyPriceRegionCommandFixtures.any,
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
  });

  describe('.deleteMany', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.deleteMany(
            new DeleteManyPriceRegionCommand({
              ids: [],
              storeId: PriceRegionFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceRegion.deleteMany()', () => {
          expect(priceRegionDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having ids', () => {
      let commandFixture: DeleteManyPriceRegionCommand;

      beforeAll(() => {
        commandFixture = new DeleteManyPriceRegionCommand({
          ids: [PriceRegionFixtures.any.id],
          storeId: PriceRegionFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.deleteMany(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegion.deleteMany() scoped to the store', () => {
          expect(priceRegionDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: { in: [PriceRegionFixtures.any.id] },
              store_id: { in: [PriceRegionFixtures.any.storeId] },
            },
          });
        });
      });

      describe('when called, and priceRegion.deleteMany() rejects with an unavailable error', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceRegionDeleteManyMock.mockRejectedValueOnce(
            buildKnownRequestError('P1001'),
          );

          try {
            await priceRegionPersistencePrismaAdapter.deleteMany(
              commandFixture,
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
    });
  });

  describe('.findMany', () => {
    let queryFixture: PriceRegionFindQuery;

    beforeAll(() => {
      queryFixture = new PriceRegionFindQuery({
        filters: { storeIds: [PriceRegionFixtures.any.storeId] },
        pagination: { page: 2, pageSize: 10 },
      });
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionFindManyMock.mockResolvedValueOnce([
          buildPriceRegionRow(PriceRegionFixtures.any),
        ]);

        result =
          await priceRegionPersistencePrismaAdapter.findMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegion.findMany()', () => {
        expect(priceRegionFindManyMock).toHaveBeenCalledExactlyOnceWith({
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
          skip: 10,
          take: 10,
          where: { store_id: { in: [PriceRegionFixtures.any.storeId] } },
        });
      });

      it('should return the price regions', () => {
        expect(result).toStrictEqual([PriceRegionFixtures.any]);
      });
    });

    describe('when called, and priceRegion.findMany() rejects with an unavailable error', () => {
      let thrown: unknown;

      beforeAll(async () => {
        priceRegionFindManyMock.mockRejectedValueOnce(
          buildKnownRequestError('P1001'),
        );

        try {
          await priceRegionPersistencePrismaAdapter.findMany(queryFixture);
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
  });

  describe('.findOne', () => {
    describe.each<[string, PriceRegion[], PriceRegion | null]>([
      ['a price region', [PriceRegionFixtures.any], PriceRegionFixtures.any],
      ['no price region', [], null],
    ])(
      'when called, and priceRegion.findMany() returns %s',
      (
        _: string,
        priceRegionsFixture: PriceRegion[],
        expected: PriceRegion | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionFindManyMock.mockResolvedValueOnce(
            priceRegionsFixture.map(buildPriceRegionRow),
          );

          result = await priceRegionPersistencePrismaAdapter.findOne(
            new PriceRegionFindQuery({
              filters: { ids: [PriceRegionFixtures.any.id] },
            }),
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

  describe('.update', () => {
    describe('having a currency code and countries', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should open one transaction', () => {
          expect(transactionMock).toHaveBeenCalledTimes(1);
        });

        it('should call priceRegion.update() scoped to the store', () => {
          expect(priceRegionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              currency_code: PriceRegionFixtures.any.currencyCode,
              name: PriceRegionFixtures.any.name,
              prices_include_tax: PriceRegionFixtures.any.pricesIncludeTax,
              updated_at: expect.any(Date) as Date,
            },
            where: {
              id: PriceRegionFixtures.any.id,
              store_id: PriceRegionFixtures.any.storeId,
            },
          });
        });

        it('should call priceRegionCountry.deleteMany()', () => {
          expect(
            priceRegionCountryDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: { region_id: PriceRegionFixtures.any.id },
          });
        });

        it('should call priceRegionCountry.createMany()', () => {
          expect(
            priceRegionCountryCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                country_code: PriceRegionCountryFixtures.any.countryCode,
                id: PriceRegionCountryFixtures.any.id,
                region_id: PriceRegionCountryFixtures.any.regionId,
                store_id: PriceRegionFixtures.any.storeId,
              },
            ],
          });
        });
      });

      describe('when called, and priceRegionCountry.createMany() rejects with a unique constraint violation', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = buildKnownRequestError('P2002');
          priceRegionCountryCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await priceRegionPersistencePrismaAdapter.update(
              UpdatePriceRegionCommandFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceRegionCountryAlreadyUsedError', () => {
          expect(PriceRegionCountryAlreadyUsedError.is(thrown)).toBe(true);
          expect(thrown).toMatchObject({ cause: errorFixture });
        });
      });

      describe.each<[string, Error, (error: unknown) => boolean]>([
        [
          'a not found error',
          buildKnownRequestError('P2025'),
          (error: unknown): boolean => PriceRegionNotFoundError.is(error),
        ],
        [
          'a currency foreign key violation',
          buildForeignKeyError('PriceRegion_currency_code_fkey'),
          (error: unknown): boolean => CurrencyNotFoundError.is(error),
        ],
      ])(
        'when called, and priceRegion.update() rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            priceRegionUpdateMock.mockRejectedValueOnce(errorFixture);

            try {
              await priceRegionPersistencePrismaAdapter.update(
                UpdatePriceRegionCommandFixtures.any,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the application error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });

          it('should not call priceRegionCountry.deleteMany()', () => {
            expect(priceRegionCountryDeleteManyMock).not.toHaveBeenCalled();
          });
        },
      );
    });

    describe('having countries out of order', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withCountriesOutOfOrder,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the countries ordered by country code', () => {
          expect(
            priceRegionCountryCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              expect.objectContaining({
                country_code: PriceRegionCountryFixtures.any.countryCode,
              }),
              expect.objectContaining({
                country_code:
                  PriceRegionCountryFixtures.withCountryCodeFr.countryCode,
              }),
            ],
          });
        });
      });
    });

    describe('having only a currency code', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withOnlyCurrencyCode,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should keep the countries', () => {
          expect(priceRegionCountryDeleteManyMock).not.toHaveBeenCalled();
          expect(priceRegionCountryCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withOnlyName,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegion.update() with only the name', () => {
          expect(priceRegionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              name: PriceRegionFixtures.any.name,
              updated_at: expect.any(Date) as Date,
            },
            where: {
              id: PriceRegionFixtures.any.id,
              store_id: PriceRegionFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having only whether the prices include taxes', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withOnlyPricesIncludeTax,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegion.update() with only that', () => {
          expect(priceRegionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              prices_include_tax: false,
              updated_at: expect.any(Date) as Date,
            },
            where: {
              id: PriceRegionFixtures.any.id,
              store_id: PriceRegionFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having only countries', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withOnlyCountries,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegion.update() without a currency code or a name', () => {
          expect(priceRegionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { updated_at: expect.any(Date) as Date },
            where: {
              id: PriceRegionFixtures.any.id,
              store_id: PriceRegionFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having no countries', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceRegionPersistencePrismaAdapter.update(
            UpdatePriceRegionCommandFixtures.withNoCountries,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionCountry.deleteMany()', () => {
          expect(priceRegionCountryDeleteManyMock).toHaveBeenCalledTimes(1);
        });

        it('should not call priceRegionCountry.createMany()', () => {
          expect(priceRegionCountryCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });
});
