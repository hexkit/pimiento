import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ProductTagFixtures } from '../../../application/fixtures/ProductTagFixtures.js';
import { CreateManyProductTagCommand } from '../../../application/models/CreateManyProductTagCommand.js';
import { DeleteManyProductTagCommand } from '../../../application/models/DeleteManyProductTagCommand.js';
import { ProductTagFindQuery } from '../../../application/models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../../../application/models/ProductTagNotFoundError.js';
import { ProductTagPersistenceUnavailableError } from '../../../application/models/ProductTagPersistenceUnavailableError.js';
import { ProductTagValueAlreadyUsedError } from '../../../application/models/ProductTagValueAlreadyUsedError.js';
import { UpdateProductTagCommand } from '../../../application/models/UpdateProductTagCommand.js';
import { type ProductTag } from '../../../domain/models/ProductTag.js';
import { ProductTagPersistencePrismaAdapter } from './ProductTagPersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

describe(ProductTagPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let productTagPersistencePrismaAdapter: ProductTagPersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    productTagPersistencePrismaAdapter = new ProductTagPersistencePrismaAdapter(
      {
        productTag: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient,
    );
  });

  describe('.createMany', () => {
    describe('having product tags', () => {
      let commandFixture: CreateManyProductTagCommand;

      beforeAll(() => {
        commandFixture = new CreateManyProductTagCommand([
          {
            id: ProductTagFixtures.any.id,
            storeId: ProductTagFixtures.any.storeId,
            value: ProductTagFixtures.any.value,
          },
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result =
            await productTagPersistencePrismaAdapter.createMany(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productTag.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: ProductTagFixtures.any.id,
                store_id: ProductTagFixtures.any.storeId,
                value: ProductTagFixtures.any.value,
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
          'a value that is already used',
          () => buildKnownRequestError('P2002'),
          (thrown: unknown): boolean =>
            ProductTagValueAlreadyUsedError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            ProductTagPersistenceUnavailableError.is(thrown),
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
              await productTagPersistencePrismaAdapter.createMany(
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
            await productTagPersistencePrismaAdapter.createMany(commandFixture);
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

    describe('having no product tags', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await productTagPersistencePrismaAdapter.createMany(
            new CreateManyProductTagCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.productTag.createMany()', () => {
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

          result = await productTagPersistencePrismaAdapter.deleteMany(
            new DeleteManyProductTagCommand({
              ids: [ProductTagFixtures.any.id],
              storeId: ProductTagFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productTag.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: { in: [ProductTagFixtures.any.id] },
              store_id: { in: [ProductTagFixtures.any.storeId] },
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
            await productTagPersistencePrismaAdapter.deleteMany(
              new DeleteManyProductTagCommand({
                ids: [ProductTagFixtures.any.id],
                storeId: ProductTagFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTagPersistenceUnavailableError', () => {
          expect(ProductTagPersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await productTagPersistencePrismaAdapter.deleteMany(
            new DeleteManyProductTagCommand({
              ids: [],
              storeId: ProductTagFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.productTag.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, ProductTagFindQuery, Prisma.ProductTagWhereInput]>([
      [
        'ids',
        new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
        }),
        { id: { in: [ProductTagFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new ProductTagFindQuery({
          filters: {
            ids: [ProductTagFixtures.any.id],
            storeIds: [ProductTagFixtures.any.storeId],
          },
        }),
        {
          id: { in: [ProductTagFixtures.any.id] },
          store_id: { in: [ProductTagFixtures.any.storeId] },
        },
      ],
      ['no ids', new ProductTagFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductTagFindQuery,
        expectedWhere: Prisma.ProductTagWhereInput,
      ) => {
        describe('when called', () => {
          let productTagFixture: ProductTag;
          let result: unknown;

          beforeAll(async () => {
            productTagFixture = ProductTagFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                created_at: productTagFixture.createdAt,
                id: productTagFixture.id,
                store_id: productTagFixture.storeId,
                updated_at: productTagFixture.updatedAt,
                value: productTagFixture.value,
              },
            ]);

            result =
              await productTagPersistencePrismaAdapter.findMany(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.productTag.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              orderBy: [{ value: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the product tags', () => {
            expect(result).toStrictEqual([productTagFixture]);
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
            await productTagPersistencePrismaAdapter.findMany(
              new ProductTagFindQuery({
                filters: {
                  ids: [ProductTagFixtures.any.id],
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

        it('should throw a ProductTagPersistenceUnavailableError', () => {
          expect(ProductTagPersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await productTagPersistencePrismaAdapter.findMany(
            new ProductTagFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productTag.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ value: 'asc' }, { id: 'asc' }],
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
      let queryFixture: ProductTagFindQuery;

      beforeAll(() => {
        queryFixture = new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: ProductTagFixtures.any.createdAt,
              id: ProductTagFixtures.any.id,
              store_id: ProductTagFixtures.any.storeId,
              updated_at: ProductTagFixtures.any.updatedAt,
              value: ProductTagFixtures.any.value,
            },
          ]);

          result =
            await productTagPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(ProductTagFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await productTagPersistencePrismaAdapter.findOne(queryFixture);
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
    describe('having a command', () => {
      let commandFixture: UpdateProductTagCommand;

      beforeAll(() => {
        commandFixture = new UpdateProductTagCommand({
          id: ProductTagFixtures.any.id,
          storeId: ProductTagFixtures.any.storeId,
          value: 'Sale',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          updateMock.mockResolvedValueOnce({});

          result =
            await productTagPersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productTag.update() scoped to the store', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith({
            data: { value: 'Sale' },
            where: {
              id: ProductTagFixtures.any.id,
              store_id: ProductTagFixtures.any.storeId,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, string, (thrown: unknown) => boolean]>([
        [
          'no matching row',
          'P2025',
          (thrown: unknown): boolean => ProductTagNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          'P1001',
          (thrown: unknown): boolean =>
            ProductTagPersistenceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorCode: string,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            updateMock.mockRejectedValueOnce(buildKnownRequestError(errorCode));

            try {
              await productTagPersistencePrismaAdapter.update(commandFixture);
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
