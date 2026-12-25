import { beforeAll, describe, expect, it } from 'vitest';

import { ProductStatus } from '@pimiento/backend-product-grpc';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcCreateProduct } from './buildGrpcCreateProduct.js';

describe(buildGrpcCreateProduct, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateProduct(ProductFixtures.anyProductCreation);
      });

      it('should return every field of the product', () => {
        expect(result).toStrictEqual(ProductFixtures.anyCreateProduct);
      });
    });
  });

  describe('having only a title', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateProduct({ title: 'Plain shirt' });
      });

      it('should leave the other fields unset', () => {
        expect(result).toStrictEqual({
          categoryIds: [],
          description: undefined,
          handle: undefined,
          height: undefined,
          hsCode: undefined,
          imageUrls: [],
          length: undefined,
          material: undefined,
          midCode: undefined,
          options: [],
          originCountry: undefined,
          shippingProfileId: undefined,
          status: ProductStatus.PRODUCT_STATUS_UNSPECIFIED,
          subtitle: undefined,
          tagIds: [],
          thumbnail: undefined,
          title: 'Plain shirt',
          typeId: undefined,
          weight: undefined,
          width: undefined,
        });
      });
    });
  });
});
