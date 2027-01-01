import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { StockLocationFixtures } from '../../../application/fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../../../application/models/CreateManyStockLocationCommand.js';
import { DeleteManyStockLocationCommand } from '../../../application/models/DeleteManyStockLocationCommand.js';
import { StockLocationFindQuery } from '../../../application/models/StockLocationFindQuery.js';
import { StockLocationInUseError } from '../../../application/models/StockLocationInUseError.js';
import { StockLocationNotFoundError } from '../../../application/models/StockLocationNotFoundError.js';
import { StockLocationPersistenceUnavailableError } from '../../../application/models/StockLocationPersistenceUnavailableError.js';
import { UpdateStockLocationCommand } from '../../../application/models/UpdateStockLocationCommand.js';
import { type StockLocation } from '../../../domain/models/StockLocation.js';
import { StockLocationPersistencePrismaAdapter } from './StockLocationPersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

describe(StockLocationPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let stockLocationPersistencePrismaAdapter: StockLocationPersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    stockLocationPersistencePrismaAdapter =
      new StockLocationPersistencePrismaAdapter({
        stockLocation: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having stock locations', () => {
      let commandFixture: CreateManyStockLocationCommand;

      beforeAll(() => {
        commandFixture = new CreateManyStockLocationCommand([
          {
            address: StockLocationFixtures.any.address,
            id: StockLocationFixtures.any.id,
            name: StockLocationFixtures.any.name,
            storeId: StockLocationFixtures.any.storeId,
          },
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result =
            await stockLocationPersistencePrismaAdapter.createMany(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.stockLocation.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                address_1: StockLocationFixtures.any.address.address1,
                address_2: StockLocationFixtures.any.address.address2,
                city: StockLocationFixtures.any.address.city,
                company: StockLocationFixtures.any.address.company,
                country_code: StockLocationFixtures.any.address.countryCode,
                id: StockLocationFixtures.any.id,
                name: StockLocationFixtures.any.name,
                phone: StockLocationFixtures.any.address.phone,
                postal_code: StockLocationFixtures.any.address.postalCode,
                province_code: StockLocationFixtures.any.address.provinceCode,
                store_id: StockLocationFixtures.any.storeId,
              },
            ],
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, () => unknown, (thrown: unknown) => boolean]>([
        [
          'a foreign key violation',
          () => buildKnownRequestError('P2003'),
          (thrown: unknown): boolean => StoreNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            StockLocationPersistenceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          buildErrorFixture: () => unknown,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            createManyMock.mockRejectedValueOnce(buildErrorFixture());

            try {
              await stockLocationPersistencePrismaAdapter.createMany(
                commandFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the mapped error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        },
      );

      describe('when called, and prisma rejects with another error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('prisma rejected');

          createManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await stockLocationPersistencePrismaAdapter.createMany(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should rethrow the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having no stock locations', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await stockLocationPersistencePrismaAdapter.createMany(
            new CreateManyStockLocationCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.stockLocation.createMany()', () => {
          expect(createManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          deleteManyMock.mockResolvedValueOnce({ count: 1 });

          result = await stockLocationPersistencePrismaAdapter.deleteMany(
            new DeleteManyStockLocationCommand({
              ids: [StockLocationFixtures.any.id],
              storeId: StockLocationFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.stockLocation.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: {
                in: [StockLocationFixtures.any.id],
              },
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          deleteManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await stockLocationPersistencePrismaAdapter.deleteMany(
              new DeleteManyStockLocationCommand({
                ids: [StockLocationFixtures.any.id],
                storeId: StockLocationFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StockLocationPersistenceUnavailableError', () => {
          expect(StockLocationPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });

      describe('when called, and a fulfillment set uses the stock location', () => {
        let thrown: unknown;

        beforeAll(async () => {
          deleteManyMock.mockRejectedValueOnce(buildKnownRequestError('P2003'));

          try {
            await stockLocationPersistencePrismaAdapter.deleteMany(
              new DeleteManyStockLocationCommand({
                ids: [StockLocationFixtures.any.id],
                storeId: StockLocationFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StockLocationInUseError', () => {
          expect(StockLocationInUseError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await stockLocationPersistencePrismaAdapter.deleteMany(
            new DeleteManyStockLocationCommand({
              ids: [],
              storeId: StockLocationFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.stockLocation.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, StockLocationFindQuery, Prisma.StockLocationWhereInput]
    >([
      [
        'ids',
        new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
        }),
        { id: { in: [StockLocationFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new StockLocationFindQuery({
          filters: {
            ids: [StockLocationFixtures.any.id],
            storeIds: [StockLocationFixtures.any.storeId],
          },
        }),
        {
          id: { in: [StockLocationFixtures.any.id] },
          store_id: { in: [StockLocationFixtures.any.storeId] },
        },
      ],
      ['no ids', new StockLocationFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: StockLocationFindQuery,
        expectedWhere: Prisma.StockLocationWhereInput,
      ) => {
        describe('when called', () => {
          let stockLocationFixture: StockLocation;
          let result: unknown;

          beforeAll(async () => {
            stockLocationFixture = StockLocationFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                address_1: stockLocationFixture.address.address1,
                address_2: stockLocationFixture.address.address2,
                city: stockLocationFixture.address.city,
                company: stockLocationFixture.address.company,
                country_code: stockLocationFixture.address.countryCode,
                created_at: stockLocationFixture.createdAt,
                id: stockLocationFixture.id,
                name: stockLocationFixture.name,
                phone: stockLocationFixture.address.phone,
                postal_code: stockLocationFixture.address.postalCode,
                province_code: stockLocationFixture.address.provinceCode,
                store_id: stockLocationFixture.storeId,
                updated_at: stockLocationFixture.updatedAt,
              },
            ]);

            result =
              await stockLocationPersistencePrismaAdapter.findMany(
                queryFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.stockLocation.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              orderBy: [{ name: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the stock locations', () => {
            expect(result).toStrictEqual([stockLocationFixture]);
          });
        });
      },
    );

    describe('having ids', () => {
      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await stockLocationPersistencePrismaAdapter.findMany(
              new StockLocationFindQuery({
                filters: {
                  ids: [StockLocationFixtures.any.id],
                },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StockLocationPersistenceUnavailableError', () => {
          expect(StockLocationPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await stockLocationPersistencePrismaAdapter.findMany(
            new StockLocationFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.stockLocation.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 40,
            take: 20,
            where: {},
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let queryFixture: StockLocationFindQuery;

      beforeAll(() => {
        queryFixture = new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              address_1: StockLocationFixtures.any.address.address1,
              address_2: StockLocationFixtures.any.address.address2,
              city: StockLocationFixtures.any.address.city,
              company: StockLocationFixtures.any.address.company,
              country_code: StockLocationFixtures.any.address.countryCode,
              created_at: StockLocationFixtures.any.createdAt,
              id: StockLocationFixtures.any.id,
              name: StockLocationFixtures.any.name,
              phone: StockLocationFixtures.any.address.phone,
              postal_code: StockLocationFixtures.any.address.postalCode,
              province_code: StockLocationFixtures.any.address.provinceCode,
              store_id: StockLocationFixtures.any.storeId,
              updated_at: StockLocationFixtures.any.updatedAt,
            },
          ]);

          result =
            await stockLocationPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(StockLocationFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await stockLocationPersistencePrismaAdapter.findOne(queryFixture);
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

  describe('.update', () => {
    describe.each<
      [
        string,
        UpdateStockLocationCommand,
        Prisma.StockLocationUncheckedUpdateInput,
      ]
    >([
      [
        'a name',
        new UpdateStockLocationCommand({
          id: StockLocationFixtures.any.id,
          name: 'Lisbon shop',
          storeId: StockLocationFixtures.any.storeId,
        }),
        { name: 'Lisbon shop' },
      ],
      [
        'an address',
        new UpdateStockLocationCommand({
          address: StockLocationFixtures.any.address,
          id: StockLocationFixtures.any.id,
          storeId: StockLocationFixtures.any.storeId,
        }),
        {
          address_1: StockLocationFixtures.any.address.address1,
          address_2: StockLocationFixtures.any.address.address2,
          city: StockLocationFixtures.any.address.city,
          company: StockLocationFixtures.any.address.company,
          country_code: StockLocationFixtures.any.address.countryCode,
          phone: StockLocationFixtures.any.address.phone,
          postal_code: StockLocationFixtures.any.address.postalCode,
          province_code: StockLocationFixtures.any.address.provinceCode,
        },
      ],
      [
        'every field',
        new UpdateStockLocationCommand({
          address: StockLocationFixtures.any.address,
          id: StockLocationFixtures.any.id,
          name: 'Lisbon shop',
          storeId: StockLocationFixtures.any.storeId,
        }),
        {
          address_1: StockLocationFixtures.any.address.address1,
          address_2: StockLocationFixtures.any.address.address2,
          city: StockLocationFixtures.any.address.city,
          company: StockLocationFixtures.any.address.company,
          country_code: StockLocationFixtures.any.address.countryCode,
          name: 'Lisbon shop',
          phone: StockLocationFixtures.any.address.phone,
          postal_code: StockLocationFixtures.any.address.postalCode,
          province_code: StockLocationFixtures.any.address.provinceCode,
        },
      ],
    ])(
      'having a command with %s',
      (
        _: string,
        commandFixture: UpdateStockLocationCommand,
        expectedData: Prisma.StockLocationUncheckedUpdateInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            updateMock.mockResolvedValueOnce({});

            result =
              await stockLocationPersistencePrismaAdapter.update(
                commandFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.stockLocation.update() scoped to the store', () => {
            expect(updateMock).toHaveBeenCalledExactlyOnceWith({
              data: expectedData,
              where: {
                id: StockLocationFixtures.any.id,
                store_id: StockLocationFixtures.any.storeId,
              },
            });
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      },
    );

    describe('having a command', () => {
      describe.each<[string, () => unknown, (thrown: unknown) => boolean]>([
        [
          'no matching row',
          () => buildKnownRequestError('P2025'),
          (thrown: unknown): boolean => StockLocationNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            StockLocationPersistenceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          buildErrorFixture: () => unknown,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            updateMock.mockRejectedValueOnce(buildErrorFixture());

            try {
              await stockLocationPersistencePrismaAdapter.update(
                new UpdateStockLocationCommand({
                  id: StockLocationFixtures.any.id,
                  storeId: StockLocationFixtures.any.storeId,
                }),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the mapped error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        },
      );
    });
  });
});
