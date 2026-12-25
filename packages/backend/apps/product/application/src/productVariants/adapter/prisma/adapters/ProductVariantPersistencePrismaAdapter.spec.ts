import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { ProductImageNotFoundError } from '../../../../products/application/models/ProductImageNotFoundError.js';
import { ProductNotFoundError } from '../../../../products/application/models/ProductNotFoundError.js';
import { PricedProductVariantFixtures } from '../../../application/fixtures/PricedProductVariantFixtures.js';
import { ProductVariantFixtures } from '../../../application/fixtures/ProductVariantFixtures.js';
import { UpdateProductVariantCommandFixtures } from '../../../application/fixtures/UpdateProductVariantCommandFixtures.js';
import { ProductVariantCodeAlreadyUsedError } from '../../../application/models/ProductVariantCodeAlreadyUsedError.js';
import { ProductVariantFindQuery } from '../../../application/models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../../../application/models/ProductVariantNotFoundError.js';
import { ProductVariantOptionsAlreadyUsedError } from '../../../application/models/ProductVariantOptionsAlreadyUsedError.js';
import { ProductVariantOptionsInvalidError } from '../../../application/models/ProductVariantOptionsInvalidError.js';
import { ProductVariantPersistenceUnavailableError } from '../../../application/models/ProductVariantPersistenceUnavailableError.js';
import { PRISMA_PRODUCT_VARIANT_INCLUDE } from '../models/PrismaProductVariant.js';
import { ProductVariantPersistencePrismaAdapter } from './ProductVariantPersistencePrismaAdapter.js';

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

describe(ProductVariantPersistencePrismaAdapter, () => {
  let productVariantCreateManyMock: ReturnType<typeof vitest.fn>;
  let productVariantDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productVariantFindManyMock: ReturnType<typeof vitest.fn>;
  let productVariantUpdateMock: ReturnType<typeof vitest.fn>;
  let productVariantImageCreateManyMock: ReturnType<typeof vitest.fn>;
  let productVariantImageDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productVariantOptionValueCreateManyMock: ReturnType<typeof vitest.fn>;
  let productVariantOptionValueDeleteManyMock: ReturnType<typeof vitest.fn>;
  let adapter: ProductVariantPersistencePrismaAdapter;

  beforeAll(() => {
    productVariantCreateManyMock = vitest.fn();
    productVariantDeleteManyMock = vitest.fn();
    productVariantFindManyMock = vitest.fn();
    productVariantUpdateMock = vitest.fn();
    productVariantImageCreateManyMock = vitest.fn();
    productVariantImageDeleteManyMock = vitest.fn();
    productVariantOptionValueCreateManyMock = vitest.fn();
    productVariantOptionValueDeleteManyMock = vitest.fn();

    const client: object = {
      productVariant: {
        createMany: productVariantCreateManyMock,
        deleteMany: productVariantDeleteManyMock,
        findMany: productVariantFindManyMock,
        update: productVariantUpdateMock,
      },
      productVariantImage: {
        createMany: productVariantImageCreateManyMock,
        deleteMany: productVariantImageDeleteManyMock,
      },
      productVariantOptionValue: {
        createMany: productVariantOptionValueCreateManyMock,
        deleteMany: productVariantOptionValueDeleteManyMock,
      },
    };

    adapter = new ProductVariantPersistencePrismaAdapter({
      ...client,
      $transaction: async (
        operation: (transaction: object) => Promise<unknown>,
      ): Promise<unknown> => operation(client),
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having a variant', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.createMany([PricedProductVariantFixtures.any]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the variant', () => {
          expect(productVariantCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                barcode: ProductVariantFixtures.any.barcode,
                ean: ProductVariantFixtures.any.ean,
                height: ProductVariantFixtures.any.height,
                hs_code: ProductVariantFixtures.any.hsCode,
                id: ProductVariantFixtures.any.id,
                length: ProductVariantFixtures.any.length,
                material: ProductVariantFixtures.any.material,
                mid_code: ProductVariantFixtures.any.midCode,
                options_key: ProductVariantFixtures.any.optionValueIds[0],
                origin_country: ProductVariantFixtures.any.originCountry,
                price_set_id: ProductVariantFixtures.any.priceSetId,
                product_id: ProductVariantFixtures.any.productId,
                rank: ProductVariantFixtures.any.rank,
                sku: ProductVariantFixtures.any.sku,
                store_id: ProductVariantFixtures.any.storeId,
                thumbnail: ProductVariantFixtures.any.thumbnail,
                title: ProductVariantFixtures.any.title,
                upc: ProductVariantFixtures.any.upc,
                weight: ProductVariantFixtures.any.weight,
                width: ProductVariantFixtures.any.width,
              },
            ],
          });
        });

        it('should link its images', () => {
          expect(
            productVariantImageCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                image_id: ProductVariantFixtures.any.imageIds[0],
                product_id: ProductVariantFixtures.any.productId,
                variant_id: ProductVariantFixtures.any.id,
              },
            ],
          });
        });

        it('should link its option values', () => {
          expect(
            productVariantOptionValueCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                option_id:
                  PricedProductVariantFixtures.any.optionValues[0]?.optionId,
                option_value_id: ProductVariantFixtures.any.optionValueIds[0],
                product_id: ProductVariantFixtures.any.productId,
                variant_id: ProductVariantFixtures.any.id,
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
          'a missing product',
          buildKnownRequestError('P2003', 'ProductVariant_product_id_fkey'),
          ProductNotFoundError.is,
        ],
        [
          'a missing image',
          buildKnownRequestError(
            'P2003',
            'ProductVariantImage_image_id_product_id_fkey',
          ),
          ProductImageNotFoundError.is,
        ],
        [
          'a value the product does not offer',
          buildKnownRequestError(
            'P2003',
            'ProductVariantOptionValue_product_id_option_id_option_valu_fkey',
          ),
          ProductVariantOptionsInvalidError.is,
        ],
        [
          'used option values',
          buildKnownRequestError(
            'P2002',
            'ProductVariant_product_id_options_key_key',
          ),
          ProductVariantOptionsAlreadyUsedError.is,
        ],
        [
          'a used SKU',
          buildKnownRequestError('P2002', 'ProductVariant_store_id_sku_key'),
          ProductVariantCodeAlreadyUsedError.is,
        ],
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductVariantPersistenceUnavailableError.is,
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
            productVariantCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.createMany([PricedProductVariantFixtures.any]);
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
          productVariantCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await adapter.createMany([PricedProductVariantFixtures.any]);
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

    describe('having no variants', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productVariantCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.deleteMany([ProductVariantFixtures.any.id]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the variants', () => {
          expect(productVariantDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: [ProductVariantFixtures.any.id] } },
          });
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductVariantPersistenceUnavailableError.is,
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
            productVariantDeleteManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.deleteMany([ProductVariantFixtures.any.id]);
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
          await adapter.deleteMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productVariantDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantFindManyMock.mockResolvedValueOnce([
            {
              barcode: ProductVariantFixtures.any.barcode,
              created_at: ProductVariantFixtures.any.createdAt,
              ean: ProductVariantFixtures.any.ean,
              height: ProductVariantFixtures.any.height,
              hs_code: ProductVariantFixtures.any.hsCode,
              id: ProductVariantFixtures.any.id,
              images: [
                {
                  image_id: ProductVariantFixtures.any.imageIds[0],
                  product_id: ProductVariantFixtures.any.productId,
                  variant_id: ProductVariantFixtures.any.id,
                },
              ],
              length: ProductVariantFixtures.any.length,
              material: ProductVariantFixtures.any.material,
              mid_code: ProductVariantFixtures.any.midCode,
              options_key: ProductVariantFixtures.any.optionValueIds[0],
              optionValues: [
                {
                  option_id:
                    PricedProductVariantFixtures.any.optionValues[0]?.optionId,
                  option_value_id: ProductVariantFixtures.any.optionValueIds[0],
                  product_id: ProductVariantFixtures.any.productId,
                  variant_id: ProductVariantFixtures.any.id,
                },
              ],
              origin_country: ProductVariantFixtures.any.originCountry,
              price_set_id: ProductVariantFixtures.any.priceSetId,
              product_id: ProductVariantFixtures.any.productId,
              rank: ProductVariantFixtures.any.rank,
              sku: ProductVariantFixtures.any.sku,
              store_id: ProductVariantFixtures.any.storeId,
              thumbnail: ProductVariantFixtures.any.thumbnail,
              title: ProductVariantFixtures.any.title,
              upc: ProductVariantFixtures.any.upc,
              updated_at: ProductVariantFixtures.any.updatedAt,
              weight: ProductVariantFixtures.any.weight,
              width: ProductVariantFixtures.any.width,
            },
          ]);

          result = await adapter.findMany(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the page', () => {
          expect(productVariantFindManyMock).toHaveBeenCalledExactlyOnceWith({
            include: PRISMA_PRODUCT_VARIANT_INCLUDE,
            orderBy: [{ rank: 'asc' }, { title: 'asc' }, { id: 'asc' }],
            skip: 5,
            take: 5,
            where: { id: { in: [ProductVariantFixtures.any.id] } },
          });
        });

        it('should return the entities', () => {
          expect(result).toStrictEqual([ProductVariantFixtures.any]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productVariantFindManyMock.mockRejectedValueOnce(
            buildKnownRequestError('P1001'),
          );

          try {
            await adapter.findMany(
              new ProductVariantFindQuery({
                filters: { ids: [ProductVariantFixtures.any.id] },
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

        it('should throw a ProductVariantPersistenceUnavailableError', () => {
          expect(ProductVariantPersistenceUnavailableError.is(thrown)).toBe(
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
          productVariantFindManyMock.mockResolvedValueOnce([
            {
              barcode: ProductVariantFixtures.any.barcode,
              created_at: ProductVariantFixtures.any.createdAt,
              ean: ProductVariantFixtures.any.ean,
              height: ProductVariantFixtures.any.height,
              hs_code: ProductVariantFixtures.any.hsCode,
              id: ProductVariantFixtures.any.id,
              images: [
                {
                  image_id: ProductVariantFixtures.any.imageIds[0],
                  product_id: ProductVariantFixtures.any.productId,
                  variant_id: ProductVariantFixtures.any.id,
                },
              ],
              length: ProductVariantFixtures.any.length,
              material: ProductVariantFixtures.any.material,
              mid_code: ProductVariantFixtures.any.midCode,
              options_key: ProductVariantFixtures.any.optionValueIds[0],
              optionValues: [
                {
                  option_id:
                    PricedProductVariantFixtures.any.optionValues[0]?.optionId,
                  option_value_id: ProductVariantFixtures.any.optionValueIds[0],
                  product_id: ProductVariantFixtures.any.productId,
                  variant_id: ProductVariantFixtures.any.id,
                },
              ],
              origin_country: ProductVariantFixtures.any.originCountry,
              price_set_id: ProductVariantFixtures.any.priceSetId,
              product_id: ProductVariantFixtures.any.productId,
              rank: ProductVariantFixtures.any.rank,
              sku: ProductVariantFixtures.any.sku,
              store_id: ProductVariantFixtures.any.storeId,
              thumbnail: ProductVariantFixtures.any.thumbnail,
              title: ProductVariantFixtures.any.title,
              upc: ProductVariantFixtures.any.upc,
              updated_at: ProductVariantFixtures.any.updatedAt,
              weight: ProductVariantFixtures.any.weight,
              width: ProductVariantFixtures.any.width,
            },
          ]);

          result = await adapter.findOne(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductVariantFixtures.any);
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantFindManyMock.mockResolvedValueOnce([]);

          result = await adapter.findOne(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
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
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            optionValues: undefined,
            title: 'New',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the variant of the product', () => {
          expect(productVariantUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { title: 'New', updated_at: expect.any(Date) },
            where: {
              id: ProductVariantFixtures.any.id,
              product_id: ProductVariantFixtures.any.productId,
              store_id: ProductVariantFixtures.any.storeId,
            },
          });
        });

        it('should not change the images', () => {
          expect(productVariantImageDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not change the option values', () => {
          expect(
            productVariantOptionValueDeleteManyMock,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'no variant',
          buildKnownRequestError('P2025'),
          ProductVariantNotFoundError.is,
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
            productVariantUpdateMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.update({
                ...UpdateProductVariantCommandFixtures.withNoChanges,
                optionValues: undefined,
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

    describe('having images and option values', () => {
      describe('when called with images', () => {
        beforeAll(async () => {
          await adapter.update({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            imageIds: ProductVariantFixtures.any.imageIds,
            optionValues: undefined,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should replace the images', () => {
          expect(
            productVariantImageDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: { variant_id: ProductVariantFixtures.any.id },
          });
          expect(
            productVariantImageCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                image_id: ProductVariantFixtures.any.imageIds[0],
                product_id: ProductVariantFixtures.any.productId,
                variant_id: ProductVariantFixtures.any.id,
              },
            ],
          });
        });
      });

      describe('when called with option values', () => {
        beforeAll(async () => {
          await adapter.update({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            optionValues: PricedProductVariantFixtures.any.optionValues,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should replace the option values', () => {
          expect(
            productVariantOptionValueDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: { variant_id: ProductVariantFixtures.any.id },
          });
          expect(
            productVariantOptionValueCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                option_id:
                  PricedProductVariantFixtures.any.optionValues[0]?.optionId,
                option_value_id: ProductVariantFixtures.any.optionValueIds[0],
                product_id: ProductVariantFixtures.any.productId,
                variant_id: ProductVariantFixtures.any.id,
              },
            ],
          });
        });
      });
    });
  });
});
