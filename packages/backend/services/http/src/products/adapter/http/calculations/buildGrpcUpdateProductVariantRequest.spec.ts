import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcUpdateProductVariantRequest } from './buildGrpcUpdateProductVariantRequest.js';

describe(buildGrpcUpdateProductVariantRequest, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateProductVariantRequest(
          { id: 'variant-id', productId: 'product-id', storeId: 'store-id' },
          ProductFixtures.anyProductVariantCreation,
        );
      });

      it('should return a change for each field', () => {
        expect(result).toStrictEqual({
          barcode: { value: 'barcode-1' },
          ean: { value: 'ean-1' },
          height: { value: 70.5 },
          hsCode: { value: '6109.10' },
          id: 'variant-id',
          imageIds: {
            values: ProductFixtures.anyCreateProductVariant.imageIds,
          },
          length: { value: 50 },
          material: { value: 'Cotton' },
          midCode: { value: 'ESACMOUT12MAD' },
          optionValueIds: {
            values: ProductFixtures.anyCreateProductVariant.optionValueIds,
          },
          originCountry: { value: 'ES' },
          priceSet: ProductFixtures.anyCreateProductVariant.priceSet,
          productId: 'product-id',
          rank: 2,
          sku: { value: 'sku-1' },
          storeId: 'store-id',
          thumbnail: { value: 'https://images.example.com/small.png' },
          title: 'Small',
          upc: { value: 'upc-1' },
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
        result = buildGrpcUpdateProductVariantRequest(
          { id: 'variant-id', productId: 'product-id', storeId: 'store-id' },
          {
            ...ProductFixtures.httpPhysicalAttributesWithNulls,
            barcode: null,
            ean: null,
            imageIds: [],
            optionValueIds: [],
            priceSet: { prices: [] },
            sku: null,
            thumbnail: null,
            upc: null,
          },
        );
      });

      it('should clear each field', () => {
        expect(result).toStrictEqual({
          barcode: {},
          ean: {},
          height: {},
          hsCode: {},
          id: 'variant-id',
          imageIds: { values: [] },
          length: {},
          material: {},
          midCode: {},
          optionValueIds: { values: [] },
          originCountry: {},
          priceSet: { prices: [] },
          productId: 'product-id',
          rank: undefined,
          sku: {},
          storeId: 'store-id',
          thumbnail: {},
          title: undefined,
          upc: {},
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
        result = buildGrpcUpdateProductVariantRequest(
          { id: 'variant-id', productId: 'product-id', storeId: 'store-id' },
          { title: 'Small' },
        );
      });

      it('should leave the other fields unchanged', () => {
        expect(result).toStrictEqual({
          barcode: undefined,
          ean: undefined,
          height: undefined,
          hsCode: undefined,
          id: 'variant-id',
          imageIds: undefined,
          length: undefined,
          material: undefined,
          midCode: undefined,
          optionValueIds: undefined,
          originCountry: undefined,
          priceSet: undefined,
          productId: 'product-id',
          rank: undefined,
          sku: undefined,
          storeId: 'store-id',
          thumbnail: undefined,
          title: 'Small',
          upc: undefined,
          weight: undefined,
          width: undefined,
        });
      });
    });
  });
});
