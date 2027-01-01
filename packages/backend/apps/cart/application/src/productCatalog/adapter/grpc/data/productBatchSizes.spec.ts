import { beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import {
  FindManyProductResponse,
  FindManyProductVariantResponse,
  type Product,
  type ProductImage,
  type ProductOptionSelection,
  ProductStatus,
  type ProductVariant,
} from '@pimiento/backend-product-grpc';

import {
  PRODUCT_VARIANTS_PER_CALL,
  PRODUCTS_PER_CALL,
} from './productBatchSizes.js';

const DATE_FIXTURE: Date = new Date('2026-12-31T10:00:00.000Z');
const MAXIMUM_RECEIVED_BYTES: number = 4 * 1024 * 1024;
const MEASURES_FIXTURE: {
  height: number;
  length: number;
  weight: number;
  width: number;
} = { height: 1.5, length: 1.5, weight: 1.5, width: 1.5 };

function buildIds(length: number): string[] {
  return Array.from({ length }, (): string => randomUUID());
}

function buildNonAsciiText(length: number): string {
  return '€'.repeat(length);
}

/** Every field at the limit the product service gives it. */
function buildLargestProduct(): Product {
  return {
    ...MEASURES_FIXTURE,
    categoryIds: buildIds(50),
    createdAt: DATE_FIXTURE,
    description: buildNonAsciiText(10_000),
    effectiveTaxClass: {
      productCategoryId: randomUUID(),
      taxClassId: randomUUID(),
    },
    handle: 'a'.repeat(255),
    hsCode: buildNonAsciiText(64),
    id: randomUUID(),
    images: Array.from(
      { length: 50 },
      (_: unknown, rank: number): ProductImage => ({
        id: randomUUID(),
        rank,
        url: buildNonAsciiText(2048),
      }),
    ),
    material: buildNonAsciiText(255),
    midCode: buildNonAsciiText(64),
    options: Array.from({ length: 25 }, (): ProductOptionSelection => ({
      optionId: randomUUID(),
      valueIds: buildIds(100),
    })),
    originCountry: 'ES',
    shippingProfileId: randomUUID(),
    status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
    storeId: randomUUID(),
    subtitle: buildNonAsciiText(255),
    tagIds: buildIds(50),
    thumbnail: buildNonAsciiText(2048),
    title: buildNonAsciiText(255),
    typeId: randomUUID(),
    updatedAt: DATE_FIXTURE,
  };
}

function buildLargestProductVariant(): ProductVariant {
  return {
    ...MEASURES_FIXTURE,
    barcode: buildNonAsciiText(128),
    createdAt: DATE_FIXTURE,
    ean: buildNonAsciiText(128),
    hsCode: buildNonAsciiText(64),
    id: randomUUID(),
    imageIds: buildIds(50),
    material: buildNonAsciiText(255),
    midCode: buildNonAsciiText(64),
    optionValueIds: buildIds(25),
    originCountry: 'ES',
    priceSetId: randomUUID(),
    productId: randomUUID(),
    rank: 1,
    sku: buildNonAsciiText(128),
    storeId: randomUUID(),
    thumbnail: buildNonAsciiText(2048),
    title: buildNonAsciiText(255),
    upc: buildNonAsciiText(128),
    updatedAt: DATE_FIXTURE,
  };
}

describe('productBatchSizes', () => {
  describe.each<[string, () => Uint8Array]>([
    [
      'the largest products',
      (): Uint8Array =>
        FindManyProductResponse.encode({
          products: Array.from(
            { length: PRODUCTS_PER_CALL },
            buildLargestProduct,
          ),
        }).finish(),
    ],
    [
      'the largest product variants',
      (): Uint8Array =>
        FindManyProductVariantResponse.encode({
          productVariants: Array.from(
            { length: PRODUCT_VARIANTS_PER_CALL },
            buildLargestProductVariant,
          ),
        }).finish(),
    ],
  ])('having %s', (_: string, encode: () => Uint8Array) => {
    describe('when a batch is encoded', () => {
      let result: Uint8Array;

      beforeAll(() => {
        result = encode();
      });

      it('should fit in what a gRPC client receives', () => {
        expect(result.byteLength).toBeLessThan(MAXIMUM_RECEIVED_BYTES);
      });
    });
  });
});
