import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProduct } from './buildHttpProduct.js';

describe(buildHttpProduct, () => {
  describe('having a product with every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProduct(ProductFixtures.anyProduct);
      });

      it('should return the product', () => {
        expect(result).toStrictEqual(ProductFixtures.anyHttpProduct);
      });
    });
  });

  describe('having a product without optional fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProduct(
          ProductFixtures.productWithRequiredFieldsOnly,
        );
      });

      it('should return null for each unset field', () => {
        expect(result).toStrictEqual(
          ProductFixtures.httpProductWithRequiredFieldsOnly,
        );
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProduct(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The product service answered without a product'),
        );
      });
    });
  });
});
