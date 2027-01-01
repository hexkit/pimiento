import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { CartResolutionContextFixtures } from '../../application/fixtures/CartResolutionContextFixtures.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { CartIssue } from '../models/CartIssue.js';
import { CartItemIssue } from '../models/CartItemIssue.js';
import { CartShippingMethodIssue } from '../models/CartShippingMethodIssue.js';
import { resolveCart } from './resolveCart.js';

describe(resolveCart, () => {
  describe('having nothing wrong', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(
          CartFixtures.any,
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the current prices and titles without issues', () => {
        expect(result).toStrictEqual(ResolvedCartFixtures.any);
      });
    });
  });

  describe('having a product variant that is gone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.empty,
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [],
          items: [
            {
              issues: [CartItemIssue.productVariantNotFound],
              productTitle: 'Stored product',
              shippingProfileId: null,
              sku: null,
              subtotal: null,
              thumbnail: 'https://example.com/stored.png',
              unitPrice: null,
              variantTitle: 'Stored variant',
            },
          ],
          itemsSubtotal: null,
          shippingMethods: [
            { issues: [CartShippingMethodIssue.shippingProfileNotUsed] },
          ],
          shippingSubtotal: { decimals: 2, value: 495n },
          total: null,
        });
      });
    });
  });

  describe('having a product variant of another store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.withProduct(
            CatalogItemsFixtures.anyProduct,
            {
              ...CatalogItemsFixtures.anyProductVariant,
              storeId: 'another-store',
            },
          ),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          items: [
            {
              issues: [CartItemIssue.productVariantNotFound],
              productTitle: 'Stored product',
              shippingProfileId: null,
              sku: null,
              subtotal: null,
              thumbnail: 'https://example.com/stored.png',
              unitPrice: null,
              variantTitle: 'Stored variant',
            },
          ],
        });
      });
    });
  });

  describe('having a product that is not published', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.withProduct({
            ...CatalogItemsFixtures.anyProduct,
            isPublished: false,
          }),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          items: [
            {
              issues: [CartItemIssue.productNotPublished],
              productTitle: 'Stored product',
              shippingProfileId: null,
              sku: null,
              subtotal: null,
              thumbnail: 'https://example.com/stored.png',
              unitPrice: null,
              variantTitle: 'Stored variant',
            },
          ],
          shippingMethods: [
            { issues: [CartShippingMethodIssue.shippingProfileNotUsed] },
          ],
        });
      });
    });
  });

  describe('having no price for the item', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          pricesByPriceSetId: new Map([
            [
              PriceFixtures.ofShippingOption.priceSetId,
              [PriceFixtures.ofShippingOption],
            ],
          ]),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [],
          items: [
            {
              issues: [CartItemIssue.priceNotFound],
              subtotal: null,
              unitPrice: null,
            },
          ],
          itemsSubtotal: null,
          shippingSubtotal: { decimals: 2, value: 495n },
          total: null,
        });
      });
    });
  });

  describe('having a product without a shipping profile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.withProduct({
            ...CatalogItemsFixtures.anyProduct,
            shippingProfileId: null,
          }),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          items: [
            {
              issues: [CartItemIssue.shippingProfileNotFound],
              shippingProfileId: null,
            },
          ],
          shippingMethods: [
            { issues: [CartShippingMethodIssue.shippingProfileNotUsed] },
          ],
        });
      });
    });
  });

  describe('having no shipping method for the shipping profile of the item', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(
          { ...CartFixtures.any, shippingMethods: [] },
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [],
          items: [{ issues: [CartItemIssue.shippingMethodMissing] }],
          shippingMethods: [],
          shippingSubtotal: { decimals: 2, value: 0n },
          total: { decimals: 2, value: 2100n },
        });
      });
    });
  });

  describe('having a shipping option that is gone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          shippingOptionById: new Map(),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          shippingMethods: [
            {
              amount: null,
              issues: [CartShippingMethodIssue.shippingOptionNotFound],
              name: 'Stored option',
            },
          ],
          shippingSubtotal: null,
          total: null,
        });
      });
    });
  });

  describe('having a shipping option of another store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          shippingOptionById: new Map([
            [
              ShippingOptionFixtures.any.id,
              { ...ShippingOptionFixtures.any, storeId: 'another-store' },
            ],
          ]),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          shippingMethods: [
            { issues: [CartShippingMethodIssue.shippingOptionNotFound] },
          ],
        });
      });
    });
  });

  describe('having a service zone that does not cover the shipping address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          coveringServiceZoneIds: new Set<string>(),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          shippingMethods: [
            {
              amount: { decimals: 2, value: 495n },
              issues: [CartShippingMethodIssue.shippingAddressNotCovered],
            },
          ],
        });
      });
    });
  });

  describe('having no price for the shipping method', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          pricesByPriceSetId: new Map([
            [
              PriceFixtures.ofProductVariant.priceSetId,
              [PriceFixtures.ofProductVariant],
            ],
          ]),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          items: [{ issues: [] }],
          shippingMethods: [
            { amount: null, issues: [CartShippingMethodIssue.priceNotFound] },
          ],
          shippingSubtotal: null,
          total: null,
        });
      });
    });
  });

  describe('having a country that is not served', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          currency: null,
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          currency: null,
          issues: [CartIssue.countryNotServed],
          items: [{ issues: [], subtotal: null, unitPrice: null }],
          itemsSubtotal: null,
          shippingMethods: [{ amount: null, issues: [] }],
          shippingSubtotal: null,
          total: null,
        });
      });
    });
  });

  describe('having no items', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(
          CartFixtures.withoutItems,
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [CartIssue.noItems],
          itemsSubtotal: { decimals: 2, value: 0n },
          shippingSubtotal: { decimals: 2, value: 0n },
          total: { decimals: 2, value: 0n },
        });
      });
    });
  });

  describe('having items and no shipping address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(
          { ...CartFixtures.any, shippingAddress: null },
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [CartIssue.shippingAddressMissing],
        });
      });
    });
  });

  describe('having an amount that is too large', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          pricesByPriceSetId: new Map([
            [
              PriceFixtures.ofProductVariant.priceSetId,
              [
                {
                  ...PriceFixtures.ofProductVariant,
                  value: BigInt(Number.MAX_SAFE_INTEGER),
                },
              ],
            ],
            [
              PriceFixtures.ofShippingOption.priceSetId,
              [PriceFixtures.ofShippingOption],
            ],
          ]),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          issues: [CartIssue.amountTooLarge],
          items: [{ issues: [], subtotal: null }],
          itemsSubtotal: null,
          shippingSubtotal: { decimals: 2, value: 495n },
          total: null,
        });
      });
    });
  });

  describe('having a product variant with its own thumbnail', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCart(CartFixtures.any, {
          ...CartResolutionContextFixtures.any,
          catalogItems: CatalogItemsFixtures.withProduct(
            CatalogItemsFixtures.anyProduct,
            {
              ...CatalogItemsFixtures.anyProductVariant,
              thumbnail: 'https://example.com/variant.png',
            },
          ),
        });
      });

      it('should return the resolved cart', () => {
        expect(result).toMatchObject({
          items: [{ issues: [], thumbnail: 'https://example.com/variant.png' }],
        });
      });
    });
  });
});
