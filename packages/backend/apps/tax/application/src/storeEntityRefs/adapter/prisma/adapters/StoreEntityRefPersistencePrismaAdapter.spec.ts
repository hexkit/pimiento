import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreEntityRefPersistenceUnavailableError } from '../../../application/models/StoreEntityRefPersistenceUnavailableError.js';
import { StoreEntityRefPersistencePrismaAdapter } from './StoreEntityRefPersistencePrismaAdapter.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_STORE_ID_FIXTURE: string = '1b2c3d4e-58e2-4b6a-9c0d-1e2f3a4b5c6d';

const LOCK_SQL: string = 'SELECT pg_advisory_xact_lock(hashtextextended(?, 0))';
const ADD_SQL: string =
  'INSERT INTO "StoreEntityRef" ("id") SELECT "candidate"."id" FROM unnest(?::uuid[]) AS "candidate"("id") WHERE NOT EXISTS (SELECT 1 FROM "StoreEntityRefTombstone" WHERE "StoreEntityRefTombstone"."id" = "candidate"."id") ON CONFLICT ("id") DO NOTHING';
const TOMBSTONE_SQL: string =
  'INSERT INTO "StoreEntityRefTombstone" ("id") SELECT unnest(?::uuid[]) ON CONFLICT ("id") DO NOTHING';

type RawCall = [string, ...unknown[]];

function toRawCalls(mock: ReturnType<typeof vitest.fn>): RawCall[] {
  return mock.mock.calls.map(([strings, ...values]: unknown[]): RawCall => [
    (strings as readonly string[]).join('?'),
    ...values,
  ]);
}

describe(StoreEntityRefPersistencePrismaAdapter, () => {
  let executeRawMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let transactionDeleteManyMock: ReturnType<typeof vitest.fn>;
  let transactionFindManyMock: ReturnType<typeof vitest.fn>;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let storeEntityRefPersistencePrismaAdapter: StoreEntityRefPersistencePrismaAdapter;

  beforeAll(() => {
    executeRawMock = vitest.fn();
    findManyMock = vitest.fn();
    transactionDeleteManyMock = vitest.fn();
    transactionFindManyMock = vitest.fn();

    const transactionClient: unknown = {
      $executeRaw: executeRawMock,
      storeEntityRef: {
        deleteMany: transactionDeleteManyMock,
        findMany: transactionFindManyMock,
      },
    };

    transactionMock = vitest
      .fn()
      .mockImplementation(
        async (
          callback: (transaction: unknown) => Promise<unknown>,
        ): Promise<unknown> => callback(transactionClient),
      );

    storeEntityRefPersistencePrismaAdapter =
      new StoreEntityRefPersistencePrismaAdapter({
        $transaction: transactionMock,
        storeEntityRef: {
          findMany: findManyMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.add', () => {
    describe('having ids out of order, one repeated', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionFindManyMock.mockResolvedValueOnce([
            { id: OTHER_STORE_ID_FIXTURE },
          ]);

          result = await storeEntityRefPersistencePrismaAdapter.add([
            STORE_ID_FIXTURE,
            OTHER_STORE_ID_FIXTURE,
            STORE_ID_FIXTURE,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should lock each id in sorted order, then insert the references without a tombstone', () => {
          expect(toRawCalls(executeRawMock)).toStrictEqual([
            [LOCK_SQL, `store-entity-ref:${OTHER_STORE_ID_FIXTURE}`],
            [LOCK_SQL, `store-entity-ref:${STORE_ID_FIXTURE}`],
            [ADD_SQL, [OTHER_STORE_ID_FIXTURE, STORE_ID_FIXTURE]],
          ]);
        });

        it('should read the references in the same transaction', () => {
          expect(transactionFindManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { id: 'asc' },
            select: { id: true },
            where: { id: { in: [OTHER_STORE_ID_FIXTURE, STORE_ID_FIXTURE] } },
          });
        });

        it('should return the ids that have a reference', () => {
          expect(result).toStrictEqual([OTHER_STORE_ID_FIXTURE]);
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([{ id: STORE_ID_FIXTURE }]);

          result = await storeEntityRefPersistencePrismaAdapter.findMany({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeEntityRef.findMany() without a transaction', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { id: 'asc' },
            select: { id: true },
            where: { id: { in: [STORE_ID_FIXTURE] } },
          });
          expect(transactionMock).not.toHaveBeenCalled();
        });

        it('should return the ids that have a reference', () => {
          expect(result).toStrictEqual([STORE_ID_FIXTURE]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having ids', () => {
      describe('when called, and a reference exists', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([{ id: STORE_ID_FIXTURE }]);

          result = await storeEntityRefPersistencePrismaAdapter.findOne({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the id', () => {
          expect(result).toBe(STORE_ID_FIXTURE);
        });
      });

      describe('when called, and no reference exists', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result = await storeEntityRefPersistencePrismaAdapter.findOne({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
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
    describe('having ids out of order', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await storeEntityRefPersistencePrismaAdapter.remove([
            STORE_ID_FIXTURE,
            OTHER_STORE_ID_FIXTURE,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should lock each id in sorted order, then insert the tombstones', () => {
          expect(toRawCalls(executeRawMock)).toStrictEqual([
            [LOCK_SQL, `store-entity-ref:${OTHER_STORE_ID_FIXTURE}`],
            [LOCK_SQL, `store-entity-ref:${STORE_ID_FIXTURE}`],
            [TOMBSTONE_SQL, [OTHER_STORE_ID_FIXTURE, STORE_ID_FIXTURE]],
          ]);
        });

        it('should delete the references after the tombstones', () => {
          expect(transactionDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: [OTHER_STORE_ID_FIXTURE, STORE_ID_FIXTURE] } },
          });
          expect(
            transactionDeleteManyMock.mock.invocationCallOrder,
          ).toStrictEqual([
            Math.max(...executeRawMock.mock.invocationCallOrder) + 1,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe.each<
    [string, () => Promise<unknown>, () => ReturnType<typeof vitest.fn>]
  >([
    [
      '.add',
      async (): Promise<unknown> =>
        storeEntityRefPersistencePrismaAdapter.add([STORE_ID_FIXTURE]),
      (): ReturnType<typeof vitest.fn> => transactionMock,
    ],
    [
      '.findMany',
      async (): Promise<unknown> =>
        storeEntityRefPersistencePrismaAdapter.findMany({
          filters: { ids: [STORE_ID_FIXTURE] },
        }),
      (): ReturnType<typeof vitest.fn> => findManyMock,
    ],
    [
      '.remove',
      async (): Promise<unknown> =>
        storeEntityRefPersistencePrismaAdapter.remove([STORE_ID_FIXTURE]),
      (): ReturnType<typeof vitest.fn> => transactionMock,
    ],
  ])(
    '%s',
    (
      _: string,
      call: () => Promise<unknown>,
      getClientMock: () => ReturnType<typeof vitest.fn>,
    ) => {
      describe('when called, and the database is unreachable', () => {
        let errorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Prisma.PrismaClientKnownRequestError(
            'Prisma request failed',
            { clientVersion: '7.10.1', code: 'P1001' },
          );

          getClientMock().mockRejectedValueOnce(errorFixture);

          try {
            await call();
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreEntityRefPersistenceUnavailableError', () => {
          expect(StoreEntityRefPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });

      describe('when called, and the database fails with another error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('unexpected');

          getClientMock().mockRejectedValueOnce(errorFixture);

          try {
            await call();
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
    },
  );
});
