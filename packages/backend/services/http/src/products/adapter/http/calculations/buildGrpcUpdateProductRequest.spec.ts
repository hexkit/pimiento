import { beforeAll, describe, expect, it } from 'vitest';

import { ProductStatus } from '@pimiento/backend-product-grpc';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcUpdateProductRequest } from './buildGrpcUpdateProductRequest.js';

describe(buildGrpcUpdateProductRequest, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateProductRequest(
          'store-id',
          'product-id',
          ProductFixtures.anyProductCreation,
        );
      });

      it('should return a change for each field', () => {
        expect(result).toStrictEqual({
          categoryIds: { values: ProductFixtures.anyCreateProduct.categoryIds },
          categoryIdsToAdd: [],
          categoryIdsToRemove: [],
          description: { value: 'A plain shirt' },
          handle: 'plain-shirt',
          height: { value: 70.5 },
          hsCode: { value: '6109.10' },
          id: 'product-id',
          imageUrls: { values: ProductFixtures.anyCreateProduct.imageUrls },
          length: { value: 50 },
          material: { value: 'Cotton' },
          midCode: { value: 'ESACMOUT12MAD' },
          options: { values: ProductFixtures.anyCreateProduct.options },
          originCountry: { value: 'ES' },
          shippingProfileId: {
            value: ProductFixtures.anyProduct.shippingProfileId,
          },
          status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
          storeId: 'store-id',
          subtitle: { value: 'For every day' },
          tagIds: { values: ProductFixtures.anyCreateProduct.tagIds },
          tagIdsToAdd: [],
          tagIdsToRemove: [],
          thumbnail: { value: 'https://images.example.com/thumbnail.png' },
          title: 'Plain shirt',
          typeId: { value: ProductFixtures.anyProduct.typeId },
          weight: { value: 180 },
          width: { value: 2 },
        });
      });
    });
  });

  describe('having null and empty fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateProductRequest('store-id', 'product-id', {
          ...ProductFixtures.httpPhysicalAttributesWithNulls,
          categoryIds: [],
          description: null,
          imageUrls: [],
          options: [],
          shippingProfileId: null,
          subtitle: null,
          tagIds: [],
          thumbnail: null,
          typeId: null,
        });
      });

      it('should clear each field', () => {
        expect(result).toStrictEqual({
          categoryIds: { values: [] },
          categoryIdsToAdd: [],
          categoryIdsToRemove: [],
          description: {},
          handle: undefined,
          height: {},
          hsCode: {},
          id: 'product-id',
          imageUrls: { values: [] },
          length: {},
          material: {},
          midCode: {},
          options: { values: [] },
          originCountry: {},
          shippingProfileId: {},
          status: undefined,
          storeId: 'store-id',
          subtitle: {},
          tagIds: { values: [] },
          tagIdsToAdd: [],
          tagIdsToRemove: [],
          thumbnail: {},
          title: undefined,
          typeId: {},
          weight: {},
          width: {},
        });
      });
    });
  });

  describe('having only a title', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateProductRequest('store-id', 'product-id', {
          title: 'Plain shirt',
        });
      });

      it('should leave the other fields unchanged', () => {
        expect(result).toStrictEqual({
          categoryIds: undefined,
          categoryIdsToAdd: [],
          categoryIdsToRemove: [],
          description: undefined,
          handle: undefined,
          height: undefined,
          hsCode: undefined,
          id: 'product-id',
          imageUrls: undefined,
          length: undefined,
          material: undefined,
          midCode: undefined,
          options: undefined,
          originCountry: undefined,
          shippingProfileId: undefined,
          status: undefined,
          storeId: 'store-id',
          subtitle: undefined,
          tagIds: undefined,
          tagIdsToAdd: [],
          tagIdsToRemove: [],
          thumbnail: undefined,
          title: 'Plain shirt',
          typeId: undefined,
          weight: undefined,
          width: undefined,
        });
      });
    });
  });

  describe('having categories and tags to add and to remove', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateProductRequest('store-id', 'product-id', {
          categoryIdsToAdd: ['added-category'],
          categoryIdsToRemove: ['removed-category'],
          tagIdsToAdd: ['added-tag'],
          tagIdsToRemove: ['removed-tag'],
        });
      });

      it('should add and remove them without replacing the others', () => {
        expect(result).toMatchObject({
          categoryIds: undefined,
          categoryIdsToAdd: ['added-category'],
          categoryIdsToRemove: ['removed-category'],
          tagIds: undefined,
          tagIdsToAdd: ['added-tag'],
          tagIdsToRemove: ['removed-tag'],
        });
      });
    });
  });
});
