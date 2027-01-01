import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StockLocationNotFoundError } from '../../../../stockLocations/application/models/StockLocationNotFoundError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { FulfillmentSetFixtures } from '../../../application/fixtures/FulfillmentSetFixtures.js';
import { CreateManyFulfillmentSetCommand } from '../../../application/models/CreateManyFulfillmentSetCommand.js';
import { DeleteManyFulfillmentSetCommand } from '../../../application/models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../../../application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../application/models/FulfillmentSetNotFoundError.js';
import { FulfillmentSetPersistenceUnavailableError } from '../../../application/models/FulfillmentSetPersistenceUnavailableError.js';
import { UpdateFulfillmentSetCommand } from '../../../application/models/UpdateFulfillmentSetCommand.js';
import { type FulfillmentSet } from '../../../domain/models/FulfillmentSet.js';
import { FulfillmentSetPersistencePrismaAdapter } from './FulfillmentSetPersistencePrismaAdapter.js';

function buildForeignKeyError(
  index: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code: 'P2003',
    meta: { driverAdapterError: { cause: { constraint: { index } } } },
  });
}

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

describe(FulfillmentSetPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let fulfillmentSetPersistencePrismaAdapter: FulfillmentSetPersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    fulfillmentSetPersistencePrismaAdapter =
      new FulfillmentSetPersistencePrismaAdapter({
        fulfillmentSet: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having fulfillment sets', () => {
      let commandFixture: CreateManyFulfillmentSetCommand;

      beforeAll(() => {
        commandFixture = new CreateManyFulfillmentSetCommand([
          {
            id: FulfillmentSetFixtures.any.id,
            name: FulfillmentSetFixtures.any.name,
            stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
            storeId: FulfillmentSetFixtures.any.storeId,
          },
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result =
            await fulfillmentSetPersistencePrismaAdapter.createMany(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: FulfillmentSetFixtures.any.id,
                name: FulfillmentSetFixtures.any.name,
                stock_location_id: FulfillmentSetFixtures.any.stockLocationId,
                store_id: FulfillmentSetFixtures.any.storeId,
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
          'a stock location foreign key violation',
          () =>
            buildForeignKeyError(
              'FulfillmentSet_stock_location_id_store_id_fkey',
            ),
          (thrown: unknown): boolean => StockLocationNotFoundError.is(thrown),
        ],
        [
          'a store foreign key violation',
          () => buildForeignKeyError('FulfillmentSet_store_id_fkey'),
          (thrown: unknown): boolean => StoreNotFoundError.is(thrown),
        ],
        [
          'a foreign key violation without a constraint',
          () => buildKnownRequestError('P2003'),
          (thrown: unknown): boolean => StoreNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            FulfillmentSetPersistenceUnavailableError.is(thrown),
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
              await fulfillmentSetPersistencePrismaAdapter.createMany(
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
            await fulfillmentSetPersistencePrismaAdapter.createMany(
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

    describe('having no fulfillment sets', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await fulfillmentSetPersistencePrismaAdapter.createMany(
            new CreateManyFulfillmentSetCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.fulfillmentSet.createMany()', () => {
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

          result = await fulfillmentSetPersistencePrismaAdapter.deleteMany(
            new DeleteManyFulfillmentSetCommand({
              ids: [FulfillmentSetFixtures.any.id],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: {
                in: [FulfillmentSetFixtures.any.id],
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
            await fulfillmentSetPersistencePrismaAdapter.deleteMany(
              new DeleteManyFulfillmentSetCommand({
                ids: [FulfillmentSetFixtures.any.id],
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSetPersistenceUnavailableError', () => {
          expect(FulfillmentSetPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });

      describe('when called, and a shipping option was created meanwhile', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = buildKnownRequestError('P2003');

          deleteManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await fulfillmentSetPersistencePrismaAdapter.deleteMany(
              new DeleteManyFulfillmentSetCommand({
                ids: [FulfillmentSetFixtures.any.id],
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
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

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await fulfillmentSetPersistencePrismaAdapter.deleteMany(
            new DeleteManyFulfillmentSetCommand({
              ids: [],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.fulfillmentSet.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, FulfillmentSetFindQuery, Prisma.FulfillmentSetWhereInput]
    >([
      [
        'ids',
        new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
        }),
        { id: { in: [FulfillmentSetFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new FulfillmentSetFindQuery({
          filters: {
            ids: [FulfillmentSetFixtures.any.id],
            storeIds: [FulfillmentSetFixtures.any.storeId],
          },
        }),
        {
          id: { in: [FulfillmentSetFixtures.any.id] },
          store_id: { in: [FulfillmentSetFixtures.any.storeId] },
        },
      ],
      ['no ids', new FulfillmentSetFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: FulfillmentSetFindQuery,
        expectedWhere: Prisma.FulfillmentSetWhereInput,
      ) => {
        describe('when called', () => {
          let fulfillmentSetFixture: FulfillmentSet;
          let result: unknown;

          beforeAll(async () => {
            fulfillmentSetFixture = FulfillmentSetFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                created_at: fulfillmentSetFixture.createdAt,
                id: fulfillmentSetFixture.id,
                name: fulfillmentSetFixture.name,
                stock_location_id: fulfillmentSetFixture.stockLocationId,
                store_id: fulfillmentSetFixture.storeId,
                updated_at: fulfillmentSetFixture.updatedAt,
              },
            ]);

            result =
              await fulfillmentSetPersistencePrismaAdapter.findMany(
                queryFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.fulfillmentSet.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              orderBy: [{ name: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the fulfillment sets', () => {
            expect(result).toStrictEqual([fulfillmentSetFixture]);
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
            await fulfillmentSetPersistencePrismaAdapter.findMany(
              new FulfillmentSetFindQuery({
                filters: {
                  ids: [FulfillmentSetFixtures.any.id],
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

        it('should throw a FulfillmentSetPersistenceUnavailableError', () => {
          expect(FulfillmentSetPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await fulfillmentSetPersistencePrismaAdapter.findMany(
            new FulfillmentSetFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.findMany() with the page', () => {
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
      let queryFixture: FulfillmentSetFindQuery;

      beforeAll(() => {
        queryFixture = new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: FulfillmentSetFixtures.any.createdAt,
              id: FulfillmentSetFixtures.any.id,
              name: FulfillmentSetFixtures.any.name,
              stock_location_id: FulfillmentSetFixtures.any.stockLocationId,
              store_id: FulfillmentSetFixtures.any.storeId,
              updated_at: FulfillmentSetFixtures.any.updatedAt,
            },
          ]);

          result =
            await fulfillmentSetPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(FulfillmentSetFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await fulfillmentSetPersistencePrismaAdapter.findOne(queryFixture);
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
        UpdateFulfillmentSetCommand,
        Prisma.FulfillmentSetUncheckedUpdateInput,
      ]
    >([
      [
        'a name',
        new UpdateFulfillmentSetCommand({
          id: FulfillmentSetFixtures.any.id,
          name: 'Pickup',
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        { name: 'Pickup' },
      ],
      [
        'a stock location id',
        new UpdateFulfillmentSetCommand({
          id: FulfillmentSetFixtures.any.id,
          stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        { stock_location_id: FulfillmentSetFixtures.any.stockLocationId },
      ],
      [
        'every field',
        new UpdateFulfillmentSetCommand({
          id: FulfillmentSetFixtures.any.id,
          name: 'Pickup',
          stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        {
          name: 'Pickup',
          stock_location_id: FulfillmentSetFixtures.any.stockLocationId,
        },
      ],
    ])(
      'having a command with %s',
      (
        _: string,
        commandFixture: UpdateFulfillmentSetCommand,
        expectedData: Prisma.FulfillmentSetUncheckedUpdateInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            updateMock.mockResolvedValueOnce({});

            result =
              await fulfillmentSetPersistencePrismaAdapter.update(
                commandFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.fulfillmentSet.update() scoped to the store', () => {
            expect(updateMock).toHaveBeenCalledExactlyOnceWith({
              data: expectedData,
              where: {
                id: FulfillmentSetFixtures.any.id,
                store_id: FulfillmentSetFixtures.any.storeId,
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
          (thrown: unknown): boolean => FulfillmentSetNotFoundError.is(thrown),
        ],
        [
          'a stock location foreign key violation',
          () =>
            buildForeignKeyError(
              'FulfillmentSet_stock_location_id_store_id_fkey',
            ),
          (thrown: unknown): boolean => StockLocationNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            FulfillmentSetPersistenceUnavailableError.is(thrown),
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
              await fulfillmentSetPersistencePrismaAdapter.update(
                new UpdateFulfillmentSetCommand({
                  id: FulfillmentSetFixtures.any.id,
                  storeId: FulfillmentSetFixtures.any.storeId,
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
