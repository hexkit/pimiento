import { beforeAll, describe, expect, it } from 'vitest';

import { CatalogItemsFixtures } from '../../application/fixtures/CatalogItemsFixtures.js';
import { findPublishedProduct } from './findPublishedProduct.js';

describe(findPublishedProduct, () => {
  describe('having a published product', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findPublishedProduct(
          CatalogItemsFixtures.any,
          CatalogItemsFixtures.anyProductVariant.id,
        );
      });

      it('should return the product', () => {
        expect(result).toStrictEqual(CatalogItemsFixtures.anyProduct);
      });
    });
  });

  describe('having a product that is not published', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findPublishedProduct(
          CatalogItemsFixtures.withProduct({
            ...CatalogItemsFixtures.anyProduct,
            isPublished: false,
          }),
          CatalogItemsFixtures.anyProductVariant.id,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having no product variant', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findPublishedProduct(
          CatalogItemsFixtures.empty,
          CatalogItemsFixtures.anyProductVariant.id,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having no product', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findPublishedProduct(
          { ...CatalogItemsFixtures.any, productById: new Map() },
          CatalogItemsFixtures.anyProductVariant.id,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
