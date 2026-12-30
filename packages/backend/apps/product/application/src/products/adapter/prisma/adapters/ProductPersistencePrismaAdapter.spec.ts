import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { ProductCategoryNotFoundError } from '../../../../productCategories/application/models/ProductCategoryNotFoundError.js';
import { ProductOptionInUseError } from '../../../../productOptions/application/models/ProductOptionInUseError.js';
import { ProductOptionNotFoundError } from '../../../../productOptions/application/models/ProductOptionNotFoundError.js';
import { ProductTagNotFoundError } from '../../../../productTags/application/models/ProductTagNotFoundError.js';
import { ProductTypeNotFoundError } from '../../../../productTypes/application/models/ProductTypeNotFoundError.js';
import { ShippingProfileNotFoundError } from '../../../../shippingProfileEntityRefs/application/models/ShippingProfileNotFoundError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { CreateProductCommandFixtures } from '../../../application/fixtures/CreateProductCommandFixtures.js';
import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { UpdateProductCommandFixtures } from '../../../application/fixtures/UpdateProductCommandFixtures.js';
import { CreateManyProductCommand } from '../../../application/models/CreateManyProductCommand.js';
import { ProductFindQuery } from '../../../application/models/ProductFindQuery.js';
import { ProductHandleAlreadyUsedError } from '../../../application/models/ProductHandleAlreadyUsedError.js';
import { ProductInvalidError } from '../../../application/models/ProductInvalidError.js';
import { ProductNotFoundError } from '../../../application/models/ProductNotFoundError.js';
import { ProductPersistenceUnavailableError } from '../../../application/models/ProductPersistenceUnavailableError.js';
import { type UpdateProductCommand } from '../../../application/models/UpdateProductCommand.js';
import { PrismaProductFixtures } from '../fixtures/PrismaProductFixtures.js';
import { PRISMA_PRODUCT_INCLUDE } from '../models/PrismaProduct.js';
import { ProductPersistencePrismaAdapter } from './ProductPersistencePrismaAdapter.js';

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

describe(ProductPersistencePrismaAdapter, () => {
  let productCreateManyMock: ReturnType<typeof vitest.fn>;
  let productDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productFindManyMock: ReturnType<typeof vitest.fn>;
  let productUpdateMock: ReturnType<typeof vitest.fn>;
  let productCategoryProductCreateManyMock: ReturnType<typeof vitest.fn>;
  let productCategoryProductDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productCategoryProductFindManyMock: ReturnType<typeof vitest.fn>;
  let productImageCreateManyMock: ReturnType<typeof vitest.fn>;
  let productImageDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productImageUpsertMock: ReturnType<typeof vitest.fn>;
  let productOptionCreateManyMock: ReturnType<typeof vitest.fn>;
  let productOptionDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productOptionFindManyMock: ReturnType<typeof vitest.fn>;
  let productOptionValueCreateManyMock: ReturnType<typeof vitest.fn>;
  let productProductOptionCreateManyMock: ReturnType<typeof vitest.fn>;
  let productProductOptionDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productProductOptionUpsertMock: ReturnType<typeof vitest.fn>;
  let productProductOptionValueCreateManyMock: ReturnType<typeof vitest.fn>;
  let productProductOptionValueDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productTagProductCreateManyMock: ReturnType<typeof vitest.fn>;
  let productTagProductDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productTagProductFindManyMock: ReturnType<typeof vitest.fn>;
  let adapter: ProductPersistencePrismaAdapter;

  beforeAll(() => {
    productCreateManyMock = vitest.fn();
    productDeleteManyMock = vitest.fn();
    productFindManyMock = vitest.fn();
    productUpdateMock = vitest.fn();
    productCategoryProductCreateManyMock = vitest.fn();
    productCategoryProductDeleteManyMock = vitest.fn();
    productCategoryProductFindManyMock = vitest.fn();
    productImageCreateManyMock = vitest.fn();
    productImageDeleteManyMock = vitest.fn();
    productImageUpsertMock = vitest.fn();
    productOptionCreateManyMock = vitest.fn();
    productOptionDeleteManyMock = vitest.fn();
    productOptionFindManyMock = vitest.fn();
    productOptionValueCreateManyMock = vitest.fn();
    productProductOptionCreateManyMock = vitest.fn();
    productProductOptionDeleteManyMock = vitest.fn();
    productProductOptionUpsertMock = vitest.fn();
    productProductOptionValueCreateManyMock = vitest.fn();
    productProductOptionValueDeleteManyMock = vitest.fn();
    productTagProductCreateManyMock = vitest.fn();
    productTagProductDeleteManyMock = vitest.fn();
    productTagProductFindManyMock = vitest.fn();

    const client: object = {
      product: {
        createMany: productCreateManyMock,
        deleteMany: productDeleteManyMock,
        findMany: productFindManyMock,
        update: productUpdateMock,
      },
      productCategoryProduct: {
        createMany: productCategoryProductCreateManyMock,
        deleteMany: productCategoryProductDeleteManyMock,
        findMany: productCategoryProductFindManyMock,
      },
      productImage: {
        createMany: productImageCreateManyMock,
        deleteMany: productImageDeleteManyMock,
        upsert: productImageUpsertMock,
      },
      productOption: {
        createMany: productOptionCreateManyMock,
        deleteMany: productOptionDeleteManyMock,
        findMany: productOptionFindManyMock,
      },
      productOptionValue: { createMany: productOptionValueCreateManyMock },
      productProductOption: {
        createMany: productProductOptionCreateManyMock,
        deleteMany: productProductOptionDeleteManyMock,
        upsert: productProductOptionUpsertMock,
      },
      productProductOptionValue: {
        createMany: productProductOptionValueCreateManyMock,
        deleteMany: productProductOptionValueDeleteManyMock,
      },
      productTagProduct: {
        createMany: productTagProductCreateManyMock,
        deleteMany: productTagProductDeleteManyMock,
        findMany: productTagProductFindManyMock,
      },
    };

    adapter = new ProductPersistencePrismaAdapter({
      ...client,
      $transaction: async (
        operation: (transaction: object) => Promise<unknown>,
      ): Promise<unknown> => operation(client),
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having a product', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.createMany(
            new CreateManyProductCommand({
              products: [CreateProductCommandFixtures.any],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the product', () => {
          expect(productCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                description: ProductFixtures.any.description,
                handle: ProductFixtures.any.handle,
                height: ProductFixtures.any.height,
                hs_code: ProductFixtures.any.hsCode,
                id: ProductFixtures.any.id,
                length: ProductFixtures.any.length,
                material: ProductFixtures.any.material,
                mid_code: ProductFixtures.any.midCode,
                origin_country: ProductFixtures.any.originCountry,
                shipping_profile_id: ProductFixtures.any.shippingProfileId,
                status: ProductFixtures.any.status,
                store_id: ProductFixtures.any.storeId,
                subtitle: ProductFixtures.any.subtitle,
                thumbnail: ProductFixtures.any.thumbnail,
                title: ProductFixtures.any.title,
                type_id: ProductFixtures.any.typeId,
                weight: ProductFixtures.any.weight,
                width: ProductFixtures.any.width,
              },
            ],
          });
        });

        it('should create its images in order', () => {
          expect(productImageCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: '91000000-0000-4000-8000-000000000001',
                product_id: ProductFixtures.any.id,
                rank: 0,
                url: 'https://cdn.example.com/front.png',
              },
              {
                id: '91000000-0000-4000-8000-000000000002',
                product_id: ProductFixtures.any.id,
                rank: 1,
                url: 'https://cdn.example.com/back.png',
              },
            ],
          });
        });

        it('should link its categories', () => {
          expect(
            productCategoryProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                category_id: ProductFixtures.any.categoryIds[0],
                product_id: ProductFixtures.any.id,
              },
            ],
            skipDuplicates: true,
          });
        });

        it('should link its tags', () => {
          expect(
            productTagProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                product_id: ProductFixtures.any.id,
                tag_id: ProductFixtures.any.tagIds[0],
              },
            ],
            skipDuplicates: true,
          });
        });

        it('should link its options', () => {
          expect(
            productProductOptionCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                option_id: ProductFixtures.any.options[0]?.optionId,
                product_id: ProductFixtures.any.id,
                rank: 0,
              },
            ],
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'a missing store',
          buildKnownRequestError('P2003', 'Product_store_id_fkey'),
          StoreNotFoundError.is,
        ],
        [
          'a missing type',
          buildKnownRequestError('P2003', 'Product_type_id_fkey'),
          ProductTypeNotFoundError.is,
        ],
        [
          'a missing shipping profile',
          buildKnownRequestError('P2003', 'Product_shipping_profile_id_fkey'),
          ShippingProfileNotFoundError.is,
        ],
        [
          'a missing category',
          buildKnownRequestError(
            'P2003',
            'ProductCategoryProduct_category_id_fkey',
          ),
          ProductCategoryNotFoundError.is,
        ],
        [
          'a missing tag',
          buildKnownRequestError('P2003', 'ProductTagProduct_tag_id_fkey'),
          ProductTagNotFoundError.is,
        ],
        [
          'a missing option',
          buildKnownRequestError(
            'P2003',
            'ProductProductOption_option_id_fkey',
          ),
          ProductOptionNotFoundError.is,
        ],
        [
          'a missing option value',
          buildKnownRequestError(
            'P2003',
            'ProductProductOptionValue_option_value_id_option_id_fkey',
          ),
          ProductOptionNotFoundError.is,
        ],
        [
          'a used handle',
          buildKnownRequestError('P2002', 'Product_store_id_handle_key'),
          ProductHandleAlreadyUsedError.is,
        ],
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductPersistenceUnavailableError.is,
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
            productCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.createMany(
                new CreateManyProductCommand({
                  products: [CreateProductCommandFixtures.any],
                  storeId: ProductFixtures.any.storeId,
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

      describe('when called, and prisma rejects with another error', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = buildKnownRequestError('P2003', 'Other_fkey');
          productCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await adapter.createMany(
              new CreateManyProductCommand({
                products: [CreateProductCommandFixtures.any],
                storeId: ProductFixtures.any.storeId,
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

    describe('having no products', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.createMany(
            new CreateManyProductCommand({
              products: [],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([
            { id: 'exclusive' },
          ]);

          result = await adapter.deleteMany([ProductFixtures.any.id]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the exclusive options of the products', () => {
          expect(productOptionFindManyMock).toHaveBeenCalledExactlyOnceWith({
            select: { id: true },
            where: {
              is_exclusive: true,
              products: {
                some: { product_id: { in: [ProductFixtures.any.id] } },
              },
            },
          });
        });

        it('should delete the products', () => {
          expect(productDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: [ProductFixtures.any.id] } },
          });
        });

        it('should delete the exclusive options after the products', () => {
          expect(productOptionDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: ['exclusive'] } },
          });
          expect(productOptionDeleteManyMock).toHaveBeenCalledAfter(
            productDeleteManyMock,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.deleteMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productFindManyMock.mockResolvedValueOnce([
            PrismaProductFixtures.any,
          ]);

          result = await adapter.findMany(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the page', () => {
          expect(productFindManyMock).toHaveBeenCalledExactlyOnceWith({
            include: PRISMA_PRODUCT_INCLUDE,
            orderBy: [{ title: 'asc' }, { id: 'asc' }],
            skip: 5,
            take: 5,
            where: { id: { in: [ProductFixtures.any.id] } },
          });
        });

        it('should return the entities', () => {
          expect(result).toStrictEqual([ProductFixtures.any]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productFindManyMock.mockRejectedValueOnce(
            buildKnownRequestError('P1001'),
          );

          try {
            await adapter.findMany(
              new ProductFindQuery({
                filters: { ids: [ProductFixtures.any.id] },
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

        it('should throw a ProductPersistenceUnavailableError', () => {
          expect(ProductPersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having ids', () => {
      describe('when called, and there is a match', () => {
        let result: unknown;

        beforeAll(async () => {
          productFindManyMock.mockResolvedValueOnce([
            PrismaProductFixtures.any,
          ]);

          result = await adapter.findOne(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductFixtures.any);
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productFindManyMock.mockResolvedValueOnce([]);

          result = await adapter.findOne(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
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
    describe('having a title', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.update({
            ...UpdateProductCommandFixtures.withNoChanges,
            title: 'New',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the product of the store', () => {
          expect(productUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { title: 'New', updated_at: expect.any(Date) },
            where: {
              id: ProductFixtures.any.id,
              store_id: ProductFixtures.any.storeId,
            },
          });
        });

        it('should not change the categories', () => {
          expect(productCategoryProductDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not change the tags', () => {
          expect(productTagProductDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not change the images', () => {
          expect(productImageDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not change the options', () => {
          expect(productProductOptionDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'no product',
          buildKnownRequestError('P2025'),
          ProductNotFoundError.is,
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
            productUpdateMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.update({
                ...UpdateProductCommandFixtures.withNoChanges,
                title: 'New',
              });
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

    describe('having categories and tags', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.update({
            ...UpdateProductCommandFixtures.withNoChanges,
            categoryIds: ['category'],
            tagIds: ['tag'],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should replace the categories', () => {
          expect(
            productCategoryProductDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: { product_id: ProductFixtures.any.id },
          });
          expect(
            productCategoryProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              { category_id: 'category', product_id: ProductFixtures.any.id },
            ],
            skipDuplicates: true,
          });
        });

        it('should replace the tags', () => {
          expect(
            productTagProductDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: { product_id: ProductFixtures.any.id },
          });
          expect(
            productTagProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [{ product_id: ProductFixtures.any.id, tag_id: 'tag' }],
            skipDuplicates: true,
          });
        });
      });
    });

    describe('having categories and tags to add and to remove', () => {
      let commandFixture: UpdateProductCommand;

      beforeAll(() => {
        commandFixture = {
          ...UpdateProductCommandFixtures.withNoChanges,
          categoryIdsToAdd: ['added-category'],
          categoryIdsToRemove: ['removed-category'],
          tagIdsToAdd: ['added-tag'],
          tagIdsToRemove: ['removed-tag'],
        };
      });

      describe('when called', () => {
        beforeAll(async () => {
          productCategoryProductFindManyMock.mockResolvedValueOnce([
            { category_id: 'added-category' },
          ]);
          productTagProductFindManyMock.mockResolvedValueOnce([
            { tag_id: 'added-tag' },
          ]);

          await adapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete only the categories to remove', () => {
          expect(
            productCategoryProductDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              category_id: { in: ['removed-category'] },
              product_id: ProductFixtures.any.id,
            },
          });
        });

        it('should link the categories to add', () => {
          expect(
            productCategoryProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                category_id: 'added-category',
                product_id: ProductFixtures.any.id,
              },
            ],
            skipDuplicates: true,
          });
        });

        it('should delete only the tags to remove', () => {
          expect(
            productTagProductDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              product_id: ProductFixtures.any.id,
              tag_id: { in: ['removed-tag'] },
            },
          });
        });

        it('should link the tags to add', () => {
          expect(
            productTagProductCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [{ product_id: ProductFixtures.any.id, tag_id: 'added-tag' }],
            skipDuplicates: true,
          });
        });
      });

      describe('when called, and the product has more than 50 categories', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productCategoryProductFindManyMock.mockResolvedValueOnce(
            Array.from(
              { length: 51 },
              (_value: unknown, index: number): { category_id: string } => ({
                category_id: String(index),
              }),
            ),
          );

          try {
            await adapter.update(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductInvalidError', () => {
          expect(ProductInvalidError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the product has more than 50 tags', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productCategoryProductFindManyMock.mockResolvedValueOnce([]);
          productTagProductFindManyMock.mockResolvedValueOnce(
            Array.from(
              { length: 51 },
              (_value: unknown, index: number): { tag_id: string } => ({
                tag_id: String(index),
              }),
            ),
          );

          try {
            await adapter.update(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductInvalidError', () => {
          expect(ProductInvalidError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having images', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.update({
            ...UpdateProductCommandFixtures.withNoChanges,
            images: [{ id: 'image', url: 'https://a.example' }],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the other images', () => {
          expect(productImageDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              product_id: ProductFixtures.any.id,
              url: { notIn: ['https://a.example'] },
            },
          });
        });

        it('should create the image, or only move it when its URL remains', () => {
          expect(productImageUpsertMock).toHaveBeenCalledExactlyOnceWith({
            create: {
              id: 'image',
              product_id: ProductFixtures.any.id,
              rank: 0,
              url: 'https://a.example',
            },
            update: { rank: 0 },
            where: {
              product_id_url: {
                product_id: ProductFixtures.any.id,
                url: 'https://a.example',
              },
            },
          });
        });
      });
    });

    describe('having options', () => {
      describe('when called', () => {
        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([
            { id: 'exclusive' },
          ]);

          await adapter.update({
            ...UpdateProductCommandFixtures.withNoChanges,
            options: [{ kind: 'existing', optionId: 'size', valueIds: ['s'] }],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the exclusive options to drop', () => {
          expect(productOptionFindManyMock).toHaveBeenCalledExactlyOnceWith({
            select: { id: true },
            where: {
              id: { notIn: ['size'] },
              is_exclusive: true,
              products: { some: { product_id: ProductFixtures.any.id } },
            },
          });
        });

        it('should delete the other values and options of the product', () => {
          expect(
            productProductOptionValueDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              option_value_id: { notIn: ['s'] },
              product_id: ProductFixtures.any.id,
            },
          });
          expect(
            productProductOptionDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              option_id: { notIn: ['size'] },
              product_id: ProductFixtures.any.id,
            },
          });
        });

        it('should delete the dropped exclusive options', () => {
          expect(productOptionDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: ['exclusive'] } },
          });
        });

        it('should link the option', () => {
          expect(
            productProductOptionUpsertMock,
          ).toHaveBeenCalledExactlyOnceWith({
            create: {
              option_id: 'size',
              product_id: ProductFixtures.any.id,
              rank: 0,
            },
            update: { rank: 0 },
            where: {
              product_id_option_id: {
                option_id: 'size',
                product_id: ProductFixtures.any.id,
              },
            },
          });
        });

        it('should link the values that are new', () => {
          expect(
            productProductOptionValueCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                option_id: 'size',
                option_value_id: 's',
                product_id: ProductFixtures.any.id,
              },
            ],
            skipDuplicates: true,
          });
        });
      });

      describe('when called, and a variant uses a value to delete', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([]);
          productProductOptionValueDeleteManyMock.mockRejectedValueOnce(
            buildKnownRequestError(
              'P2003',
              'ProductVariantOptionValue_product_id_option_id_option_valu_fkey',
            ),
          );

          try {
            await adapter.update({
              ...UpdateProductCommandFixtures.withNoChanges,
              options: [],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionInUseError', () => {
          expect(ProductOptionInUseError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
