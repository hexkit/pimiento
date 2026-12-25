import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductTermKind } from '../models/ProductTerm.ts';
import {
  buildProductCategoriesApiPath,
  buildProductOptionsApiPath,
  buildProductTermsApiPath,
  buildProductVariantsApiPath,
  buildProductsApiPath,
} from './buildProductApiPath.ts';

describe(buildProductsApiPath, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductsApiPath('a/b');
      });

      it('should return the encoded path', () => {
        expect(result).toBe('/v1/stores/a%2Fb/products');
      });
    });
  });
});

describe(buildProductVariantsApiPath, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductVariantsApiPath('a/b', 'c/d');
      });

      it('should return the encoded path', () => {
        expect(result).toBe('/v1/stores/a%2Fb/products/c%2Fd/variants');
      });
    });
  });
});

describe(buildProductOptionsApiPath, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductOptionsApiPath('a/b');
      });

      it('should return the encoded path', () => {
        expect(result).toBe('/v1/stores/a%2Fb/product-options');
      });
    });
  });
});

describe(buildProductCategoriesApiPath, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductCategoriesApiPath('a/b');
      });

      it('should return the encoded path', () => {
        expect(result).toBe('/v1/stores/a%2Fb/product-categories');
      });
    });
  });
});

describe(buildProductTermsApiPath, () => {
  describe.each<[ProductTermKind, string]>([
    ['tag', '/v1/stores/a%2Fb/product-tags'],
    ['type', '/v1/stores/a%2Fb/product-types'],
  ])('having kind "%s"', (kindFixture: ProductTermKind, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductTermsApiPath('a/b', kindFixture);
      });

      it('should return the encoded path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
