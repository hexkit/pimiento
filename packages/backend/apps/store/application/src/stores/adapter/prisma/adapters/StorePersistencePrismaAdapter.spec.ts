import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreFixtures } from '../../../application/fixtures/StoreFixtures.js';
import { StoreFindQuery } from '../../../application/models/StoreFindQuery.js';
import { StoreNameAlreadyUsedError } from '../../../application/models/StoreNameAlreadyUsedError.js';
import { StoreNotFoundError } from '../../../application/models/StoreNotFoundError.js';
import { StorePersistenceUnavailableError } from '../../../application/models/StorePersistenceUnavailableError.js';
import { type Store } from '../../../domain/models/Store.js';
import { StorePersistencePrismaAdapter } from './StorePersistencePrismaAdapter.js';

type AdapterMethod = 'create' | 'delete' | 'findMany' | 'update';

function knownRequestError(code: string): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
  });
}

function storeRow(store: Store): {
  created_at: Date;
  id: string;
  name: string;
  updated_at: Date;
} {
  return {
    created_at: new Date('2026-12-17T00:00:00.000Z'),
    id: store.id,
    name: store.name,
    updated_at: new Date('2026-12-17T00:00:00.000Z'),
  };
}

describe(StorePersistencePrismaAdapter, () => {
  let createMock: ReturnType<typeof vitest.fn>;
  let deleteMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let storePersistencePrismaAdapter: StorePersistencePrismaAdapter;

  async function callAdapter(method: AdapterMethod): Promise<unknown> {
    switch (method) {
      case 'create':
        return storePersistencePrismaAdapter.create(StoreFixtures.any);
      case 'delete':
        return storePersistencePrismaAdapter.delete(StoreFixtures.any.id);
      case 'findMany':
        return storePersistencePrismaAdapter.findMany(
          new StoreFindQuery({ filters: { ids: [StoreFixtures.any.id] } }),
        );
      case 'update':
        return storePersistencePrismaAdapter.update(
          StoreFixtures.withNameRenamed,
        );
    }
  }

  function mockFor(method: AdapterMethod): ReturnType<typeof vitest.fn> {
    switch (method) {
      case 'create':
        return createMock;
      case 'delete':
        return deleteMock;
      case 'findMany':
        return findManyMock;
      case 'update':
        return updateMock;
    }
  }

  beforeAll(() => {
    createMock = vitest.fn();
    deleteMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    storePersistencePrismaAdapter = new StorePersistencePrismaAdapter({
      store: {
        create: createMock,
        delete: deleteMock,
        findMany: findManyMock,
        update: updateMock,
      },
    } as unknown as PrismaClient);
  });

  describe('.create', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        createMock.mockResolvedValueOnce(storeRow(StoreFixtures.any));

        result = await storePersistencePrismaAdapter.create(StoreFixtures.any);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call store.create() with the id and the name', () => {
        expect(createMock).toHaveBeenCalledExactlyOnceWith({
          data: {
            id: StoreFixtures.any.id,
            name: StoreFixtures.any.name,
          },
        });
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.update', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        updateMock.mockResolvedValueOnce(
          storeRow(StoreFixtures.withNameRenamed),
        );

        result = await storePersistencePrismaAdapter.update(
          StoreFixtures.withNameRenamed,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call store.update() where the id, writing the name', () => {
        expect(updateMock).toHaveBeenCalledExactlyOnceWith({
          data: {
            name: StoreFixtures.withNameRenamed.name,
          },
          where: {
            id: StoreFixtures.withNameRenamed.id,
          },
        });
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.delete', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        deleteMock.mockResolvedValueOnce(storeRow(StoreFixtures.any));

        result = await storePersistencePrismaAdapter.delete(
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call store.delete() where the id', () => {
        expect(deleteMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: StoreFixtures.any.id,
          },
        });
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            storeRow(StoreFixtures.any),
            storeRow(StoreFixtures.other),
          ]);

          result = await storePersistencePrismaAdapter.findMany(
            new StoreFindQuery({
              filters: { ids: [StoreFixtures.any.id, StoreFixtures.other.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call store.findMany() where the id is in the ids', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            where: {
              id: {
                in: [StoreFixtures.any.id, StoreFixtures.other.id],
              },
            },
          });
        });

        it('should return stores without timestamps', () => {
          expect(result).toStrictEqual([
            StoreFixtures.any,
            StoreFixtures.other,
          ]);
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await storePersistencePrismaAdapter.findMany(
            new StoreFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.store.findMany() with the page', () => {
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
      let queryFixture: StoreFindQuery;

      beforeAll(() => {
        queryFixture = new StoreFindQuery({
          filters: { ids: [StoreFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([storeRow(StoreFixtures.any)]);

          result = await storePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(StoreFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result = await storePersistencePrismaAdapter.findOne(queryFixture);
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

  describe.each<[AdapterMethod, string, new (cause?: unknown) => Error]>([
    ['create', 'P2002', StoreNameAlreadyUsedError],
    ['update', 'P2002', StoreNameAlreadyUsedError],
    ['update', 'P2025', StoreNotFoundError],
    ['delete', 'P2025', StoreNotFoundError],
  ])(
    'having .%s and a %s error',
    (
      method: AdapterMethod,
      code: string,
      errorType: new (cause?: unknown) => Error,
    ) => {
      describe('when called', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let result: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError(code);

          mockFor(method).mockRejectedValueOnce(prismaErrorFixture);

          try {
            await callAdapter(method);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the mapped error with the Prisma error as cause', () => {
          expect(result).toStrictEqual(new errorType(prismaErrorFixture));
          expect((result as Error).cause).toBe(prismaErrorFixture);
        });
      });
    },
  );

  describe.each<[AdapterMethod]>([
    ['create'],
    ['delete'],
    ['findMany'],
    ['update'],
  ])('having .%s', (method: AdapterMethod) => {
    describe.each<[string, () => Error]>([
      [
        'a PrismaClientInitializationError',
        (): Error =>
          new Prisma.PrismaClientInitializationError(
            "Can't reach database server",
            '7.10.1',
          ),
      ],
      ['a P1001 error', (): Error => knownRequestError('P1001')],
      ['a P1002 error', (): Error => knownRequestError('P1002')],
      ['a P1008 error', (): Error => knownRequestError('P1008')],
      ['a P1017 error', (): Error => knownRequestError('P1017')],
      ['a P2024 error', (): Error => knownRequestError('P2024')],
    ])(
      'when called, and the client rejects with %s',
      (_: string, buildError: () => Error) => {
        let prismaErrorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          prismaErrorFixture = buildError();

          mockFor(method).mockRejectedValueOnce(prismaErrorFixture);

          try {
            await callAdapter(method);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StorePersistenceUnavailableError with the Prisma error as cause', () => {
          expect(result).toBeInstanceOf(StorePersistenceUnavailableError);
          expect((result as Error).cause).toBe(prismaErrorFixture);
        });
      },
    );

    describe('when called, and the client rejects with an unmapped error', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let result: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2003');

        mockFor(method).mockRejectedValueOnce(prismaErrorFixture);

        try {
          await callAdapter(method);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the error', () => {
        expect(result).toBe(prismaErrorFixture);
      });
    });
  });
});
