import { beforeAll, describe, expect, it } from 'vitest';

import {
  CartIssue,
  CartItemIssue,
  CartShippingMethodIssue,
} from '@pimiento/backend-cart-grpc';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartMessage } from './buildCartMessage.js';

describe(buildCartMessage, () => {
  describe('having an open cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMessage(ResolvedCartFixtures.any);
      });

      it('should return the message without a stock code', () => {
        expect(result).toStrictEqual({
          billingAddress: undefined,
          completedAt: undefined,
          countryCode: 'ES',
          createdAt: ResolvedCartFixtures.any.createdAt,
          currency: { code: 'eur', decimalDigits: 2 },
          id: '00000001-0000-4000-8000-000000000000',
          issues: [],
          items: [
            {
              id: '00000004-0000-4000-8000-000000000000',
              issues: [],
              productId: '00000005-0000-4000-8000-000000000000',
              productTitle: 'Book',
              productVariantId: '00000006-0000-4000-8000-000000000000',
              quantity: 2,
              shippingProfileId: '00000009-0000-4000-8000-000000000000',
              sku: undefined,
              subtotal: { currencyCode: 'eur', decimals: 2, value: 2100n },
              thumbnail: 'https://example.com/book.png',
              unitPrice: { currencyCode: 'eur', decimals: 3, value: 10500n },
              variantTitle: 'Paperback',
            },
          ],
          itemsSubtotal: { currencyCode: 'eur', decimals: 2, value: 2100n },
          shippingAddress: {
            address1: 'Calle Mayor 1',
            address2: '3B',
            city: 'Madrid',
            company: 'Pimiento',
            countryCode: 'ES',
            firstName: 'Mina',
            lastName: 'Prieto',
            phone: '+34 600 000 000',
            postalCode: '28013',
            provinceCode: 'M',
          },
          shippingMethods: [
            {
              amount: { currencyCode: 'eur', decimals: 2, value: 495n },
              id: '00000007-0000-4000-8000-000000000000',
              issues: [],
              name: 'Standard',
              shippingOptionId: '00000008-0000-4000-8000-000000000000',
              shippingProfileId: '00000009-0000-4000-8000-000000000000',
            },
          ],
          shippingSubtotal: { currencyCode: 'eur', decimals: 2, value: 495n },
          storeId: '00000002-0000-4000-8000-000000000000',
          total: { currencyCode: 'eur', decimals: 2, value: 2595n },
          updatedAt: ResolvedCartFixtures.any.updatedAt,
          userId: '00000003-0000-4000-8000-000000000000',
        });
      });
    });
  });

  describe('having a completed cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMessage(ResolvedCartFixtures.withCompletedAt);
      });

      it('should return the date and the stock code', () => {
        expect(result).toMatchObject({
          completedAt: ResolvedCartFixtures.withCompletedAt.completedAt,
          items: [{ sku: 'SKU-1' }],
        });
      });
    });
  });

  describe('having a completed cart whose product variant had no stock code', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMessage({
          ...ResolvedCartFixtures.withIssues,
          completedAt: new Date(),
        });
      });

      it('should leave it unset', () => {
        expect(result).toMatchObject({ items: [{ sku: undefined }] });
      });
    });
  });

  describe('having issues', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMessage(ResolvedCartFixtures.withIssues);
      });

      it('should return them, and leave what is unknown unset', () => {
        expect(result).toMatchObject({
          currency: undefined,
          issues: [CartIssue.CART_ISSUE_COUNTRY_NOT_SERVED],
          items: [
            {
              issues: [CartItemIssue.CART_ITEM_ISSUE_PRODUCT_NOT_PUBLISHED],
              shippingProfileId: undefined,
              subtotal: undefined,
              thumbnail: undefined,
              unitPrice: undefined,
            },
          ],
          itemsSubtotal: undefined,
          shippingAddress: undefined,
          shippingMethods: [
            {
              amount: undefined,
              issues: [
                CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_ADDRESS_NOT_COVERED,
              ],
            },
          ],
          shippingSubtotal: undefined,
          total: undefined,
        });
      });
    });
  });
});
