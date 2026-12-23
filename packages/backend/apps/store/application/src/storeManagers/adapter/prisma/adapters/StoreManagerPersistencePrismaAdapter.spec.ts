import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../stores/application/models/StoreNotFoundError.js';
import { StorePersistenceUnavailableError } from '../../../../stores/application/models/StorePersistenceUnavailableError.js';
import { StoreManagerFixtures } from '../../../application/fixtures/StoreManagerFixtures.js';
import { StoreManagerFindQuery } from '../../../application/models/StoreManagerFindQuery.js';
import { UserNotFoundError } from '../../../application/models/UserNotFoundError.js';
import { StoreManagerPersistencePrismaAdapter } from './StoreManagerPersistencePrismaAdapter.js';

type AdapterMethod = 'add' | 'findMany' | 'remove';

function knownRequestError(
  code: string,
  meta?: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
    ...(meta === undefined ? {} : { meta }),
  });
}

function foreignKeyError(index: string): Prisma.PrismaClientKnownRequestError {
  return knownRequestError('P2003', {
    driverAdapterError: {
      cause: {
        constraint: { index },
        kind: 'ForeignKeyConstraintViolation',
      },
    },
  });
}

describe(StoreManagerPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let storeManagerPersistencePrismaAdapter: StoreManagerPersistencePrismaAdapter;

  async function callAdapter(method: AdapterMethod): Promise<unknown> {
    switch (method) {
      case 'add':
        return storeManagerPersistencePrismaAdapter.add(
          StoreManagerFixtures.any,
        );
      case 'findMany':
        return storeManagerPersistencePrismaAdapter.findMany(
          new StoreManagerFindQuery({
            filters: { storeIds: [StoreManagerFixtures.any.storeId] },
          }),
        );
      case 'remove':
        return storeManagerPersistencePrismaAdapter.remove(
          StoreManagerFixtures.any,
        );
    }
  }

  function mockFor(method: AdapterMethod): ReturnType<typeof vitest.fn> {
    switch (method) {
      case 'add':
        return createManyMock;
      case 'findMany':
        return findManyMock;
      case 'remove':
        return deleteManyMock;
    }
  }

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();

    storeManagerPersistencePrismaAdapter =
      new StoreManagerPersistencePrismaAdapter({
        storeManager: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.add', () => {
    describe('having a store manager', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result = await callAdapter('add');
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManager.createMany() skipping duplicates', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                store_id: StoreManagerFixtures.any.storeId,
                user_id: StoreManagerFixtures.any.userId,
              },
            ],
            skipDuplicates: true,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<
        [
          string,
          Prisma.PrismaClientKnownRequestError,
          (error: unknown) => boolean,
        ]
      >([
        [
          'the store foreign key',
          foreignKeyError('StoreManager_store_id_fkey'),
          StoreNotFoundError.is,
        ],
        [
          'the user foreign key',
          foreignKeyError('StoreManager_user_id_fkey'),
          UserNotFoundError.is,
        ],
      ])(
        'when called, and the insert violates %s',
        (
          _: string,
          errorFixture: Prisma.PrismaClientKnownRequestError,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            createManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await callAdapter('add');
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the matching not-found error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        },
      );

      describe('when called, and the insert violates another foreign key', () => {
        let errorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = foreignKeyError('Other_fkey');

          createManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await callAdapter('add');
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

  describe('.findMany', () => {
    describe('having store ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              store_id: StoreManagerFixtures.any.storeId,
              user_id: StoreManagerFixtures.any.userId,
            },
          ]);

          result = await callAdapter('findMany');
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManager.findMany() ordered by time and user', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ created_at: 'asc' }, { user_id: 'asc' }],
            select: { store_id: true, user_id: true },
            where: { store_id: { in: [StoreManagerFixtures.any.storeId] } },
          });
        });

        it('should return the managers', () => {
          expect(result).toStrictEqual([StoreManagerFixtures.any]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let queryFixture: StoreManagerFindQuery;

      beforeAll(() => {
        queryFixture = new StoreManagerFindQuery({
          filters: { storeIds: [StoreManagerFixtures.any.storeId] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              store_id: StoreManagerFixtures.any.storeId,
              user_id: StoreManagerFixtures.any.userId,
            },
          ]);

          result =
            await storeManagerPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(StoreManagerFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await storeManagerPersistencePrismaAdapter.findOne(queryFixture);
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

  describe('.remove', () => {
    describe('having a store manager', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          deleteManyMock.mockResolvedValueOnce({ count: 0 });

          result = await callAdapter('remove');
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManager.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              store_id: StoreManagerFixtures.any.storeId,
              user_id: StoreManagerFixtures.any.userId,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe.each<[AdapterMethod]>([['add'], ['findMany'], ['remove']])(
    '.%s',
    (method: AdapterMethod) => {
      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          mockFor(method).mockRejectedValueOnce(knownRequestError('P1001'));

          try {
            await callAdapter(method);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StorePersistenceUnavailableError', () => {
          expect(StorePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    },
  );
});
