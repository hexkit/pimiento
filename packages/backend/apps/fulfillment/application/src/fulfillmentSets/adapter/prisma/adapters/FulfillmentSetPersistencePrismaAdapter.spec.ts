import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { FulfillmentSetFixtures } from '../../../application/fixtures/FulfillmentSetFixtures.js';
import { CreateManyFulfillmentSetCommand } from '../../../application/models/CreateManyFulfillmentSetCommand.js';
import { DeleteManyFulfillmentSetCommand } from '../../../application/models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../../../application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetPersistenceUnavailableError } from '../../../application/models/FulfillmentSetPersistenceUnavailableError.js';
import { type FulfillmentSetSearchCriteria } from '../../../application/models/FulfillmentSetSearchCriteria.js';
import { type FulfillmentSet } from '../../../domain/models/FulfillmentSet.js';
import { FulfillmentSetPersistencePrismaAdapter } from './FulfillmentSetPersistencePrismaAdapter.js';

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
  let fulfillmentSetPersistencePrismaAdapter: FulfillmentSetPersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();

    fulfillmentSetPersistencePrismaAdapter =
      new FulfillmentSetPersistencePrismaAdapter({
        fulfillmentSet: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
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
          'a foreign key violation',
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
        new FulfillmentSetFindQuery({ ids: [FulfillmentSetFixtures.any.id] }),
        { id: { in: [FulfillmentSetFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new FulfillmentSetFindQuery({
          ids: [FulfillmentSetFixtures.any.id],
          storeIds: [FulfillmentSetFixtures.any.storeId],
        }),
        {
          id: { in: [FulfillmentSetFixtures.any.id] },
          store_id: { in: [FulfillmentSetFixtures.any.storeId] },
        },
      ],
      ['no ids', new FulfillmentSetFindQuery({}), {}],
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
                ids: [FulfillmentSetFixtures.any.id],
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
  });

  describe('.search', () => {
    describe('having no name', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await fulfillmentSetPersistencePrismaAdapter.search({
            ids: undefined,
            limit: 10,
            nameLike: undefined,
            offset: 0,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.findMany() without a name filter', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 0,
            take: 10,
            where: {
              store_id: FulfillmentSetFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await fulfillmentSetPersistencePrismaAdapter.search({
            ids: [FulfillmentSetFixtures.any.id],
            limit: 1,
            nameLike: undefined,
            offset: 0,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.findMany() with an id filter', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 0,
            take: 1,
            where: {
              id: { in: [FulfillmentSetFixtures.any.id] },
              store_id: FulfillmentSetFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having a name with LIKE wildcards', () => {
      let criteriaFixture: FulfillmentSetSearchCriteria;

      beforeAll(() => {
        criteriaFixture = {
          ids: undefined,
          limit: 10,
          nameLike: '50%_off',
          offset: 20,
          storeId: FulfillmentSetFixtures.any.storeId,
        };
      });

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
              store_id: fulfillmentSetFixture.storeId,
              updated_at: fulfillmentSetFixture.updatedAt,
            },
          ]);

          result =
            await fulfillmentSetPersistencePrismaAdapter.search(
              criteriaFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.fulfillmentSet.findMany()', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 20,
            take: 10,
            where: {
              name: {
                contains: '50\\%\\_off',
                mode: 'insensitive',
              },
              store_id: FulfillmentSetFixtures.any.storeId,
            },
          });
        });

        it('should return the fulfillment sets', () => {
          expect(result).toStrictEqual([fulfillmentSetFixture]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await fulfillmentSetPersistencePrismaAdapter.search(
              criteriaFixture,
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
  });
});
