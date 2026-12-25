import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProductVariant } from './buildHttpProductVariant.js';

describe(buildHttpProductVariant, () => {
  describe('having a product variant and unordered prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductVariant(ProductFixtures.anyProductVariant, [
          { currencyCode: 'usd', decimals: 2, value: 1050 },
          { currencyCode: 'eur', decimals: 2, value: 950 },
        ]);
      });

      it('should return the product variant with its prices ordered by currency code', () => {
        expect(result).toStrictEqual({
          ...ProductFixtures.anyHttpProductVariant,
          priceSet: {
            id: ProductFixtures.anyProductVariant.priceSetId,
            prices: [
              { currencyCode: 'eur', decimals: 2, value: 950 },
              { currencyCode: 'usd', decimals: 2, value: 1050 },
            ],
          },
        });
      });
    });
  });

  describe('having a product variant without optional fields and no prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductVariant(
          ProductFixtures.productVariantWithRequiredFieldsOnly,
          [],
        );
      });

      it('should return null for each unset field', () => {
        expect(result).toStrictEqual(
          ProductFixtures.httpProductVariantWithRequiredFieldsOnly,
        );
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductVariant(undefined, []);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The product variant service answered without a product variant',
          ),
        );
      });
    });
  });
});
