import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcCreateProductVariant } from './buildGrpcCreateProductVariant.js';

describe(buildGrpcCreateProductVariant, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateProductVariant(
          ProductFixtures.anyProductVariantCreation,
        );
      });

      it('should return every field of the product variant', () => {
        expect(result).toStrictEqual(ProductFixtures.anyCreateProductVariant);
      });
    });
  });

  describe('having only a title and no prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateProductVariant({
          priceSet: { prices: [] },
          title: 'Small',
        });
      });

      it('should leave the other fields unset', () => {
        expect(result).toStrictEqual({
          barcode: undefined,
          ean: undefined,
          height: undefined,
          hsCode: undefined,
          imageIds: [],
          length: undefined,
          material: undefined,
          midCode: undefined,
          optionValueIds: [],
          originCountry: undefined,
          priceSet: { prices: [] },
          rank: undefined,
          sku: undefined,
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
