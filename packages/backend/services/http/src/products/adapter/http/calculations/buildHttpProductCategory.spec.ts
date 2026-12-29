import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProductCategory } from './buildHttpProductCategory.js';

describe(buildHttpProductCategory, () => {
  describe('having a product category', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductCategory(ProductFixtures.anyProductCategory);
      });

      it('should return the product category', () => {
        expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
      });
    });
  });

  describe('having a root product category', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductCategory({
          ...ProductFixtures.anyProductCategory,
          parentCategoryId: undefined,
        });
      });

      it('should return a null parent', () => {
        expect(result).toStrictEqual({
          ...ProductFixtures.anyHttpProductCategory,
          parentCategoryId: null,
        });
      });
    });
  });

  describe('having a product category without a tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductCategory({
          ...ProductFixtures.anyProductCategory,
          effectiveTaxClass: undefined,
          taxClassId: undefined,
        });
      });

      it('should return a null tax class and a null effective tax class', () => {
        expect(result).toStrictEqual({
          ...ProductFixtures.anyHttpProductCategory,
          effectiveTaxClass: null,
          taxClassId: null,
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductCategory(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The product category service answered without a product category',
          ),
        );
      });
    });
  });
});
