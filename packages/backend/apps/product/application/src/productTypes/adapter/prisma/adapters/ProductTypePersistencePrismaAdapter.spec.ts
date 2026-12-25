import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ProductTypeFixtures } from '../../../application/fixtures/ProductTypeFixtures.js';
import { CreateManyProductTypeCommand } from '../../../application/models/CreateManyProductTypeCommand.js';
import { DeleteManyProductTypeCommand } from '../../../application/models/DeleteManyProductTypeCommand.js';
import { ProductTypeFindQuery } from '../../../application/models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../../../application/models/ProductTypeNotFoundError.js';
import { ProductTypePersistenceUnavailableError } from '../../../application/models/ProductTypePersistenceUnavailableError.js';
import { ProductTypeValueAlreadyUsedError } from '../../../application/models/ProductTypeValueAlreadyUsedError.js';
import { UpdateProductTypeCommand } from '../../../application/models/UpdateProductTypeCommand.js';
import { type ProductType } from '../../../domain/models/ProductType.js';
import { ProductTypePersistencePrismaAdapter } from './ProductTypePersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

describe(ProductTypePersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let productTypePersistencePrismaAdapter: ProductTypePersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    productTypePersistencePrismaAdapter =
      new ProductTypePersistencePrismaAdapter({
        productType: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having product types', () => {
      let commandFixture: CreateManyProductTypeCommand;

      beforeAll(() => {
        commandFixture = new CreateManyProductTypeCommand([
          {
            id: ProductTypeFixtures.any.id,
            storeId: ProductTypeFixtures.any.storeId,
            value: ProductTypeFixtures.any.value,
          },
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result =
            await productTypePersistencePrismaAdapter.createMany(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productType.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: ProductTypeFixtures.any.id,
                store_id: ProductTypeFixtures.any.storeId,
                value: ProductTypeFixtures.any.value,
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
            ProductTypeValueAlreadyUsedError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            ProductTypePersistenceUnavailableError.is(thrown),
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
              await productTypePersistencePrismaAdapter.createMany(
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
            await productTypePersistencePrismaAdapter.createMany(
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

    describe('having no product types', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await productTypePersistencePrismaAdapter.createMany(
            new CreateManyProductTypeCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.productType.createMany()', () => {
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

          result = await productTypePersistencePrismaAdapter.deleteMany(
            new DeleteManyProductTypeCommand({
              ids: [ProductTypeFixtures.any.id],
              storeId: ProductTypeFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productType.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: { in: [ProductTypeFixtures.any.id] },
              store_id: { in: [ProductTypeFixtures.any.storeId] },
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
            await productTypePersistencePrismaAdapter.deleteMany(
              new DeleteManyProductTypeCommand({
                ids: [ProductTypeFixtures.any.id],
                storeId: ProductTypeFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTypePersistenceUnavailableError', () => {
          expect(ProductTypePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await productTypePersistencePrismaAdapter.deleteMany(
            new DeleteManyProductTypeCommand({
              ids: [],
              storeId: ProductTypeFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.productType.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, ProductTypeFindQuery, Prisma.ProductTypeWhereInput]>(
      [
        [
          'ids',
          new ProductTypeFindQuery({
            filters: { ids: [ProductTypeFixtures.any.id] },
          }),
          { id: { in: [ProductTypeFixtures.any.id] } },
        ],
        [
          'ids and store ids',
          new ProductTypeFindQuery({
            filters: {
              ids: [ProductTypeFixtures.any.id],
              storeIds: [ProductTypeFixtures.any.storeId],
            },
          }),
          {
            id: { in: [ProductTypeFixtures.any.id] },
            store_id: { in: [ProductTypeFixtures.any.storeId] },
          },
        ],
        ['no ids', new ProductTypeFindQuery({ filters: {} }), {}],
      ],
    )(
      'having %s',
      (
        _: string,
        queryFixture: ProductTypeFindQuery,
        expectedWhere: Prisma.ProductTypeWhereInput,
      ) => {
        describe('when called', () => {
          let productTypeFixture: ProductType;
          let result: unknown;

          beforeAll(async () => {
            productTypeFixture = ProductTypeFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                created_at: productTypeFixture.createdAt,
                id: productTypeFixture.id,
                store_id: productTypeFixture.storeId,
                updated_at: productTypeFixture.updatedAt,
                value: productTypeFixture.value,
              },
            ]);

            result =
              await productTypePersistencePrismaAdapter.findMany(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.productType.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              orderBy: [{ value: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the product types', () => {
            expect(result).toStrictEqual([productTypeFixture]);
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
            await productTypePersistencePrismaAdapter.findMany(
              new ProductTypeFindQuery({
                filters: {
                  ids: [ProductTypeFixtures.any.id],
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

        it('should throw a ProductTypePersistenceUnavailableError', () => {
          expect(ProductTypePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await productTypePersistencePrismaAdapter.findMany(
            new ProductTypeFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productType.findMany() with the page', () => {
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
      let queryFixture: ProductTypeFindQuery;

      beforeAll(() => {
        queryFixture = new ProductTypeFindQuery({
          filters: { ids: [ProductTypeFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: ProductTypeFixtures.any.createdAt,
              id: ProductTypeFixtures.any.id,
              store_id: ProductTypeFixtures.any.storeId,
              updated_at: ProductTypeFixtures.any.updatedAt,
              value: ProductTypeFixtures.any.value,
            },
          ]);

          result =
            await productTypePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(ProductTypeFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await productTypePersistencePrismaAdapter.findOne(queryFixture);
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
      let commandFixture: UpdateProductTypeCommand;

      beforeAll(() => {
        commandFixture = new UpdateProductTypeCommand({
          id: ProductTypeFixtures.any.id,
          storeId: ProductTypeFixtures.any.storeId,
          value: 'Trousers',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          updateMock.mockResolvedValueOnce({});

          result =
            await productTypePersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.productType.update() scoped to the store', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith({
            data: { value: 'Trousers' },
            where: {
              id: ProductTypeFixtures.any.id,
              store_id: ProductTypeFixtures.any.storeId,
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
          (thrown: unknown): boolean => ProductTypeNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          'P1001',
          (thrown: unknown): boolean =>
            ProductTypePersistenceUnavailableError.is(thrown),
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
              await productTypePersistencePrismaAdapter.update(commandFixture);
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
