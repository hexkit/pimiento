import { beforeAll, describe, expect, it } from 'vitest';

import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { CartResolutionContextFixtures } from '../../application/fixtures/CartResolutionContextFixtures.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { CartItemIssue } from '../models/CartItemIssue.js';
import { resolveCartItem } from './resolveCartItem.js';

describe(resolveCartItem, () => {
  describe('having an item that can be bought', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCartItem(
          CartFixtures.any,
          CartFixtures.anyItem,
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the current item', () => {
        expect(result).toStrictEqual(ResolvedCartFixtures.any.items[0]);
      });
    });
  });

  describe('having neither a price nor a shipping profile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCartItem(CartFixtures.any, CartFixtures.anyItem, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.withProduct({
            ...CatalogItemsFixtures.anyProduct,
            shippingProfileId: null,
          }),
          pricesByPriceSetId: new Map(),
        });
      });

      it('should return both issues', () => {
        expect(result).toMatchObject({
          issues: [
            CartItemIssue.priceNotFound,
            CartItemIssue.shippingProfileNotFound,
          ],
        });
      });
    });
  });

  describe('having a product variant whose product is gone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCartItem(CartFixtures.any, CartFixtures.anyItem, {
          ...CartResolutionContextFixtures.any,
          catalogItems: { ...CatalogItemsFixtures.any, productById: new Map() },
        });
      });

      it('should return a product variant that is gone', () => {
        expect(result).toMatchObject({
          issues: [CartItemIssue.productVariantNotFound],
          productTitle: 'Stored product',
        });
      });
    });
  });
});
