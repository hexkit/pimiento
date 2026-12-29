import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxClassNotFoundError } from '../../../../taxClassEntityRefs/application/models/TaxClassNotFoundError.js';
import { ProductCategoryFixtures } from '../../../application/fixtures/ProductCategoryFixtures.js';
import { UpdateProductCategoryCommandFixtures } from '../../../application/fixtures/UpdateProductCategoryCommandFixtures.js';
import { CreateManyProductCategoryCommand } from '../../../application/models/CreateManyProductCategoryCommand.js';
import { DeleteManyProductCategoryCommand } from '../../../application/models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../../../application/models/ProductCategoryFindQuery.js';
import { ProductCategoryHandleAlreadyUsedError } from '../../../application/models/ProductCategoryHandleAlreadyUsedError.js';
import { ProductCategoryHasChildrenError } from '../../../application/models/ProductCategoryHasChildrenError.js';
import { ProductCategoryNotFoundError } from '../../../application/models/ProductCategoryNotFoundError.js';
import { ProductCategoryParentInvalidError } from '../../../application/models/ProductCategoryParentInvalidError.js';
import { ProductCategoryPersistenceUnavailableError } from '../../../application/models/ProductCategoryPersistenceUnavailableError.js';
import { UpdateProductCategoryCommand } from '../../../application/models/UpdateProductCategoryCommand.js';
import { ProductCategoryPersistencePrismaAdapter } from './ProductCategoryPersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
  constraint?: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
    meta: {
      driverAdapterError: { cause: { constraint: { index: constraint } } },
    },
  });
}

describe(ProductCategoryPersistencePrismaAdapter, () => {
  let productCategoryCreateManyMock: ReturnType<typeof vitest.fn>;
  let productCategoryDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productCategoryFindManyMock: ReturnType<typeof vitest.fn>;
  let productCategoryFindUniqueOrThrowMock: ReturnType<typeof vitest.fn>;
  let productCategoryUpdateMock: ReturnType<typeof vitest.fn>;
  let executeRawMock: ReturnType<typeof vitest.fn>;
  let adapter: ProductCategoryPersistencePrismaAdapter;

  beforeAll(() => {
    productCategoryCreateManyMock = vitest.fn();
    productCategoryDeleteManyMock = vitest.fn();
    productCategoryFindManyMock = vitest.fn();
    productCategoryFindUniqueOrThrowMock = vitest.fn();
    productCategoryUpdateMock = vitest.fn();
    executeRawMock = vitest.fn();

    const client: object = {
      $executeRaw: executeRawMock,
      productCategory: {
        createMany: productCategoryCreateManyMock,
        deleteMany: productCategoryDeleteManyMock,
        findMany: productCategoryFindManyMock,
        findUniqueOrThrow: productCategoryFindUniqueOrThrowMock,
        update: productCategoryUpdateMock,
      },
    };

    adapter = new ProductCategoryPersistencePrismaAdapter({
      ...client,
      $transaction: async (
        operation: (transaction: object) => Promise<unknown>,
      ): Promise<unknown> => operation(client),
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having a root category', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.createMany(
            new CreateManyProductCategoryCommand([
              {
                description: ProductCategoryFixtures.any.description,
                handle: ProductCategoryFixtures.any.handle,
                id: ProductCategoryFixtures.any.id,
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.any.name,
                parentCategoryId: ProductCategoryFixtures.any.parentCategoryId,
                rank: ProductCategoryFixtures.any.rank,
                storeId: ProductCategoryFixtures.any.storeId,
                taxClassId: ProductCategoryFixtures.any.taxClassId,
              },
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should lock the category tree of the store', () => {
          expect(executeRawMock).toHaveBeenCalledTimes(1);
        });

        it('should not look for a parent', () => {
          expect(productCategoryFindUniqueOrThrowMock).not.toHaveBeenCalled();
        });

        it('should create the category', () => {
          expect(productCategoryCreateManyMock).toHaveBeenCalledExactlyOnceWith(
            {
              data: [
                {
                  description: ProductCategoryFixtures.any.description,
                  handle: ProductCategoryFixtures.any.handle,
                  id: ProductCategoryFixtures.any.id,
                  is_active: ProductCategoryFixtures.any.isActive,
                  is_internal: ProductCategoryFixtures.any.isInternal,
                  mpath: ProductCategoryFixtures.any.mpath,
                  name: ProductCategoryFixtures.any.name,
                  parent_category_id:
                    ProductCategoryFixtures.any.parentCategoryId,
                  rank: ProductCategoryFixtures.any.rank,
                  store_id: ProductCategoryFixtures.any.storeId,
                  tax_class_id: ProductCategoryFixtures.any.taxClassId,
                },
              ],
            },
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'a missing store',
          buildKnownRequestError('P2003', 'ProductCategory_store_id_fkey'),
          StoreNotFoundError.is,
        ],
        [
          'a missing tax class',
          buildKnownRequestError('P2003', 'ProductCategory_tax_class_id_fkey'),
          TaxClassNotFoundError.is,
        ],
        [
          'a missing parent',
          buildKnownRequestError(
            'P2003',
            'ProductCategory_parent_category_id_fkey',
          ),
          ProductCategoryNotFoundError.is,
        ],
        [
          'a used handle',
          buildKnownRequestError('P2002'),
          ProductCategoryHandleAlreadyUsedError.is,
        ],
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductCategoryPersistenceUnavailableError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productCategoryCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.createMany(
                new CreateManyProductCategoryCommand([
                  {
                    description: ProductCategoryFixtures.any.description,
                    handle: ProductCategoryFixtures.any.handle,
                    id: ProductCategoryFixtures.any.id,
                    isActive: true,
                    isInternal: false,
                    name: ProductCategoryFixtures.any.name,
                    parentCategoryId:
                      ProductCategoryFixtures.any.parentCategoryId,
                    rank: ProductCategoryFixtures.any.rank,
                    storeId: ProductCategoryFixtures.any.storeId,
                    taxClassId: ProductCategoryFixtures.any.taxClassId,
                  },
                ]),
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
          productCategoryCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await adapter.createMany(
              new CreateManyProductCategoryCommand([
                {
                  description: ProductCategoryFixtures.any.description,
                  handle: ProductCategoryFixtures.any.handle,
                  id: ProductCategoryFixtures.any.id,
                  isActive: true,
                  isInternal: false,
                  name: ProductCategoryFixtures.any.name,
                  parentCategoryId:
                    ProductCategoryFixtures.any.parentCategoryId,
                  rank: ProductCategoryFixtures.any.rank,
                  storeId: ProductCategoryFixtures.any.storeId,
                  taxClassId: ProductCategoryFixtures.any.taxClassId,
                },
              ]),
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

    describe('having a child category', () => {
      describe('when called', () => {
        beforeAll(async () => {
          productCategoryFindUniqueOrThrowMock.mockResolvedValueOnce({
            created_at: ProductCategoryFixtures.any.createdAt,
            description: ProductCategoryFixtures.any.description,
            handle: ProductCategoryFixtures.any.handle,
            id: ProductCategoryFixtures.any.id,
            is_active: ProductCategoryFixtures.any.isActive,
            is_internal: ProductCategoryFixtures.any.isInternal,
            mpath: ProductCategoryFixtures.any.mpath,
            name: ProductCategoryFixtures.any.name,
            parent_category_id: ProductCategoryFixtures.any.parentCategoryId,
            rank: ProductCategoryFixtures.any.rank,
            store_id: ProductCategoryFixtures.any.storeId,
            tax_class_id: ProductCategoryFixtures.any.taxClassId,
            updated_at: ProductCategoryFixtures.any.updatedAt,
          });

          await adapter.createMany(
            new CreateManyProductCategoryCommand([
              {
                description:
                  ProductCategoryFixtures.withParentCategoryId.description,
                handle: ProductCategoryFixtures.withParentCategoryId.handle,
                id: ProductCategoryFixtures.withParentCategoryId.id,
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.withParentCategoryId.name,
                parentCategoryId:
                  ProductCategoryFixtures.withParentCategoryId.parentCategoryId,
                rank: ProductCategoryFixtures.withParentCategoryId.rank,
                storeId: ProductCategoryFixtures.withParentCategoryId.storeId,
                taxClassId:
                  ProductCategoryFixtures.withParentCategoryId.taxClassId,
              },
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the parent in the store', () => {
          expect(
            productCategoryFindUniqueOrThrowMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: ProductCategoryFixtures.any.id,
              store_id: ProductCategoryFixtures.any.storeId,
            },
          });
        });

        it('should create the category below its parent', () => {
          expect(productCategoryCreateManyMock).toHaveBeenCalledExactlyOnceWith(
            {
              data: [
                {
                  description:
                    ProductCategoryFixtures.withParentCategoryId.description,
                  handle: ProductCategoryFixtures.withParentCategoryId.handle,
                  id: ProductCategoryFixtures.withParentCategoryId.id,
                  is_active:
                    ProductCategoryFixtures.withParentCategoryId.isActive,
                  is_internal:
                    ProductCategoryFixtures.withParentCategoryId.isInternal,
                  mpath: ProductCategoryFixtures.withParentCategoryId.mpath,
                  name: ProductCategoryFixtures.withParentCategoryId.name,
                  parent_category_id:
                    ProductCategoryFixtures.withParentCategoryId
                      .parentCategoryId,
                  rank: ProductCategoryFixtures.withParentCategoryId.rank,
                  store_id:
                    ProductCategoryFixtures.withParentCategoryId.storeId,
                  tax_class_id:
                    ProductCategoryFixtures.withParentCategoryId.taxClassId,
                },
              ],
            },
          );
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'no parent',
          buildKnownRequestError('P2025'),
          ProductCategoryNotFoundError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productCategoryFindUniqueOrThrowMock.mockRejectedValueOnce(
              errorFixture,
            );

            try {
              await adapter.createMany(
                new CreateManyProductCategoryCommand([
                  {
                    description:
                      ProductCategoryFixtures.withParentCategoryId.description,
                    handle: ProductCategoryFixtures.withParentCategoryId.handle,
                    id: ProductCategoryFixtures.withParentCategoryId.id,
                    isActive: true,
                    isInternal: false,
                    name: ProductCategoryFixtures.withParentCategoryId.name,
                    parentCategoryId:
                      ProductCategoryFixtures.withParentCategoryId
                        .parentCategoryId,
                    rank: ProductCategoryFixtures.withParentCategoryId.rank,
                    storeId:
                      ProductCategoryFixtures.withParentCategoryId.storeId,
                    taxClassId:
                      ProductCategoryFixtures.withParentCategoryId.taxClassId,
                  },
                ]),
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

    describe('having no categories', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.createMany(new CreateManyProductCategoryCommand([]));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productCategoryCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.deleteMany(
            new DeleteManyProductCategoryCommand({
              ids: [ProductCategoryFixtures.any.id],
              storeId: ProductCategoryFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the categories of the store', () => {
          expect(productCategoryDeleteManyMock).toHaveBeenCalledExactlyOnceWith(
            {
              where: {
                id: { in: [ProductCategoryFixtures.any.id] },
                store_id: { in: [ProductCategoryFixtures.any.storeId] },
              },
            },
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'a child that remains',
          buildKnownRequestError(
            'P2003',
            'ProductCategory_parent_category_id_fkey',
          ),
          ProductCategoryHasChildrenError.is,
        ],
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductCategoryPersistenceUnavailableError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productCategoryDeleteManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.deleteMany(
                new DeleteManyProductCategoryCommand({
                  ids: [ProductCategoryFixtures.any.id],
                  storeId: ProductCategoryFixtures.any.storeId,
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

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.deleteMany(
            new DeleteManyProductCategoryCommand({
              ids: [],
              storeId: ProductCategoryFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productCategoryDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryFindManyMock.mockResolvedValueOnce([
            {
              created_at: ProductCategoryFixtures.any.createdAt,
              description: ProductCategoryFixtures.any.description,
              handle: ProductCategoryFixtures.any.handle,
              id: ProductCategoryFixtures.any.id,
              is_active: ProductCategoryFixtures.any.isActive,
              is_internal: ProductCategoryFixtures.any.isInternal,
              mpath: ProductCategoryFixtures.any.mpath,
              name: ProductCategoryFixtures.any.name,
              parent_category_id: ProductCategoryFixtures.any.parentCategoryId,
              rank: ProductCategoryFixtures.any.rank,
              store_id: ProductCategoryFixtures.any.storeId,
              tax_class_id: ProductCategoryFixtures.any.taxClassId,
              updated_at: ProductCategoryFixtures.any.updatedAt,
            },
          ]);

          result = await adapter.findMany(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the page', () => {
          expect(productCategoryFindManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ rank: 'asc' }, { name: 'asc' }, { id: 'asc' }],
            skip: 5,
            take: 5,
            where: { id: { in: [ProductCategoryFixtures.any.id] } },
          });
        });

        it('should return the entities', () => {
          expect(result).toStrictEqual([ProductCategoryFixtures.any]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productCategoryFindManyMock.mockRejectedValueOnce(
            buildKnownRequestError('P1001'),
          );

          try {
            await adapter.findMany(
              new ProductCategoryFindQuery({
                filters: { ids: [ProductCategoryFixtures.any.id] },
                pagination: { page: 2, pageSize: 5 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductCategoryPersistenceUnavailableError', () => {
          expect(ProductCategoryPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having ids', () => {
      describe('when called, and there is a match', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryFindManyMock.mockResolvedValueOnce([
            {
              created_at: ProductCategoryFixtures.any.createdAt,
              description: ProductCategoryFixtures.any.description,
              handle: ProductCategoryFixtures.any.handle,
              id: ProductCategoryFixtures.any.id,
              is_active: ProductCategoryFixtures.any.isActive,
              is_internal: ProductCategoryFixtures.any.isInternal,
              mpath: ProductCategoryFixtures.any.mpath,
              name: ProductCategoryFixtures.any.name,
              parent_category_id: ProductCategoryFixtures.any.parentCategoryId,
              rank: ProductCategoryFixtures.any.rank,
              store_id: ProductCategoryFixtures.any.storeId,
              tax_class_id: ProductCategoryFixtures.any.taxClassId,
              updated_at: ProductCategoryFixtures.any.updatedAt,
            },
          ]);

          result = await adapter.findOne(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductCategoryFixtures.any);
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryFindManyMock.mockResolvedValueOnce([]);

          result = await adapter.findOne(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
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
    describe('having every field but the parent', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.update(
            new UpdateProductCategoryCommand({
              ...UpdateProductCategoryCommandFixtures.withNoChanges,
              description: 'New',
              handle: 'new',
              isActive: false,
              isInternal: true,
              name: 'New',
              rank: 3,
              taxClassId: ProductCategoryFixtures.any.taxClassId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the category of the store', () => {
          expect(productCategoryUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              description: 'New',
              handle: 'new',
              is_active: false,
              is_internal: true,
              name: 'New',
              rank: 3,
              tax_class_id: ProductCategoryFixtures.any.taxClassId,
              updated_at: expect.any(Date),
            },
            where: {
              id: ProductCategoryFixtures.any.id,
              store_id: ProductCategoryFixtures.any.storeId,
            },
          });
        });

        it('should not lock the category tree', () => {
          expect(executeRawMock).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'no category',
          buildKnownRequestError('P2025'),
          ProductCategoryNotFoundError.is,
        ],
        [
          'a missing tax class',
          buildKnownRequestError('P2003', 'ProductCategory_tax_class_id_fkey'),
          TaxClassNotFoundError.is,
        ],
        [
          'a used handle',
          buildKnownRequestError('P2002'),
          ProductCategoryHandleAlreadyUsedError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productCategoryUpdateMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.update(
                new UpdateProductCategoryCommand({
                  ...UpdateProductCategoryCommandFixtures.withNoChanges,
                  name: 'New',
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

    describe('having a null tax class', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.update(
            new UpdateProductCategoryCommand({
              ...UpdateProductCategoryCommandFixtures.withNoChanges,
              taxClassId: null,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should clear the tax class', () => {
          expect(productCategoryUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { tax_class_id: null, updated_at: expect.any(Date) },
            where: {
              id: ProductCategoryFixtures.any.id,
              store_id: ProductCategoryFixtures.any.storeId,
            },
          });
        });
      });
    });

    describe('having a parent', () => {
      describe('when called', () => {
        beforeAll(async () => {
          productCategoryFindUniqueOrThrowMock
            .mockResolvedValueOnce({
              created_at: ProductCategoryFixtures.any.createdAt,
              description: ProductCategoryFixtures.any.description,
              handle: ProductCategoryFixtures.any.handle,
              id: ProductCategoryFixtures.any.id,
              is_active: ProductCategoryFixtures.any.isActive,
              is_internal: ProductCategoryFixtures.any.isInternal,
              mpath: ProductCategoryFixtures.any.mpath,
              name: ProductCategoryFixtures.any.name,
              parent_category_id: ProductCategoryFixtures.any.parentCategoryId,
              rank: ProductCategoryFixtures.any.rank,
              store_id: ProductCategoryFixtures.any.storeId,
              tax_class_id: ProductCategoryFixtures.any.taxClassId,
              updated_at: ProductCategoryFixtures.any.updatedAt,
            })
            .mockResolvedValueOnce({
              ...{
                created_at: ProductCategoryFixtures.any.createdAt,
                description: ProductCategoryFixtures.any.description,
                handle: ProductCategoryFixtures.any.handle,
                id: ProductCategoryFixtures.any.id,
                is_active: ProductCategoryFixtures.any.isActive,
                is_internal: ProductCategoryFixtures.any.isInternal,
                mpath: ProductCategoryFixtures.any.mpath,
                name: ProductCategoryFixtures.any.name,
                parent_category_id:
                  ProductCategoryFixtures.any.parentCategoryId,
                rank: ProductCategoryFixtures.any.rank,
                store_id: ProductCategoryFixtures.any.storeId,
                tax_class_id: ProductCategoryFixtures.any.taxClassId,
                updated_at: ProductCategoryFixtures.any.updatedAt,
              },
              mpath: 'root.parent',
            });

          await adapter.update(
            new UpdateProductCategoryCommand({
              ...UpdateProductCategoryCommandFixtures.withNoChanges,
              parentCategoryId: 'parent',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should set the parent and the path', () => {
          expect(productCategoryUpdateMock).toHaveBeenNthCalledWith(1, {
            data: {
              mpath: `root.parent.${ProductCategoryFixtures.any.id}`,
              parent_category_id: 'parent',
            },
            where: { id: ProductCategoryFixtures.any.id },
          });
        });

        it('should lock the tree, then move the descendants', () => {
          expect(executeRawMock).toHaveBeenCalledTimes(2);
        });
      });

      describe('when called, and the parent is a descendant', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productCategoryFindUniqueOrThrowMock
            .mockResolvedValueOnce({
              created_at: ProductCategoryFixtures.any.createdAt,
              description: ProductCategoryFixtures.any.description,
              handle: ProductCategoryFixtures.any.handle,
              id: ProductCategoryFixtures.any.id,
              is_active: ProductCategoryFixtures.any.isActive,
              is_internal: ProductCategoryFixtures.any.isInternal,
              mpath: ProductCategoryFixtures.any.mpath,
              name: ProductCategoryFixtures.any.name,
              parent_category_id: ProductCategoryFixtures.any.parentCategoryId,
              rank: ProductCategoryFixtures.any.rank,
              store_id: ProductCategoryFixtures.any.storeId,
              tax_class_id: ProductCategoryFixtures.any.taxClassId,
              updated_at: ProductCategoryFixtures.any.updatedAt,
            })
            .mockResolvedValueOnce({
              created_at:
                ProductCategoryFixtures.withParentCategoryId.createdAt,
              description:
                ProductCategoryFixtures.withParentCategoryId.description,
              handle: ProductCategoryFixtures.withParentCategoryId.handle,
              id: ProductCategoryFixtures.withParentCategoryId.id,
              is_active: ProductCategoryFixtures.withParentCategoryId.isActive,
              is_internal:
                ProductCategoryFixtures.withParentCategoryId.isInternal,
              mpath: ProductCategoryFixtures.withParentCategoryId.mpath,
              name: ProductCategoryFixtures.withParentCategoryId.name,
              parent_category_id:
                ProductCategoryFixtures.withParentCategoryId.parentCategoryId,
              rank: ProductCategoryFixtures.withParentCategoryId.rank,
              store_id: ProductCategoryFixtures.withParentCategoryId.storeId,
              tax_class_id:
                ProductCategoryFixtures.withParentCategoryId.taxClassId,
              updated_at:
                ProductCategoryFixtures.withParentCategoryId.updatedAt,
            });

          try {
            await adapter.update(
              new UpdateProductCategoryCommand({
                ...UpdateProductCategoryCommandFixtures.withNoChanges,
                parentCategoryId:
                  ProductCategoryFixtures.withParentCategoryId.id,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductCategoryParentInvalidError', () => {
          expect(ProductCategoryParentInvalidError.is(thrown)).toBe(true);
        });

        it('should not update the category', () => {
          expect(productCategoryUpdateMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a null parent', () => {
      describe('when called', () => {
        beforeAll(async () => {
          productCategoryFindUniqueOrThrowMock.mockResolvedValueOnce({
            created_at: ProductCategoryFixtures.withParentCategoryId.createdAt,
            description:
              ProductCategoryFixtures.withParentCategoryId.description,
            handle: ProductCategoryFixtures.withParentCategoryId.handle,
            id: ProductCategoryFixtures.withParentCategoryId.id,
            is_active: ProductCategoryFixtures.withParentCategoryId.isActive,
            is_internal:
              ProductCategoryFixtures.withParentCategoryId.isInternal,
            mpath: ProductCategoryFixtures.withParentCategoryId.mpath,
            name: ProductCategoryFixtures.withParentCategoryId.name,
            parent_category_id:
              ProductCategoryFixtures.withParentCategoryId.parentCategoryId,
            rank: ProductCategoryFixtures.withParentCategoryId.rank,
            store_id: ProductCategoryFixtures.withParentCategoryId.storeId,
            tax_class_id:
              ProductCategoryFixtures.withParentCategoryId.taxClassId,
            updated_at: ProductCategoryFixtures.withParentCategoryId.updatedAt,
          });

          await adapter.update(
            new UpdateProductCategoryCommand({
              ...UpdateProductCategoryCommandFixtures.withNoChanges,
              id: ProductCategoryFixtures.withParentCategoryId.id,
              parentCategoryId: null,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should make the category a root', () => {
          expect(productCategoryUpdateMock).toHaveBeenNthCalledWith(1, {
            data: {
              mpath: ProductCategoryFixtures.withParentCategoryId.id,
              parent_category_id: null,
            },
            where: { id: ProductCategoryFixtures.withParentCategoryId.id },
          });
        });
      });
    });
  });
});
