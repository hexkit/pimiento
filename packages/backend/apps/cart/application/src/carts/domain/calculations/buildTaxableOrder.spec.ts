import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationFixtures } from '../../../fulfillment/application/fixtures/StockLocationFixtures.js';
import { type TaxableOrder } from '../../../taxes/domain/models/TaxableOrder.js';
import { CartAddressFixtures } from '../../application/fixtures/CartAddressFixtures.js';
import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { buildTaxableOrder } from './buildTaxableOrder.js';

const [ITEM_FIXTURE]: ResolvedCart['items'] =
  ResolvedCartFixtures.withOrigins.items;
const [SHIPPING_METHOD_FIXTURE]: ResolvedCart['shippingMethods'] =
  ResolvedCartFixtures.withOrigins.shippingMethods;

const EXPECTED: TaxableOrder = {
  buyerAddress: CartAddressFixtures.any,
  currency: { code: 'eur', decimalDigits: 2 },
  destination: CartAddressFixtures.any,
  items: [
    {
      amount: { decimals: 2, value: 2100n },
      id: CartFixtures.anyItem.id,
      quantity: 2,
      shippingMethodId: CartFixtures.anyShippingMethod.id,
      taxClassId: '0000000f-0000-4000-8000-000000000000',
    },
  ],
  pricesIncludeTax: true,
  shippingMethods: [
    {
      amount: { decimals: 2, value: 495n },
      id: CartFixtures.anyShippingMethod.id,
      origin: StockLocationFixtures.any.address,
    },
  ],
  storeId: CartFixtures.any.storeId,
  taxedOn: '2026-12-31',
};

describe(buildTaxableOrder, () => {
  describe.each<[string, Partial<ResolvedCart>, TaxableOrder]>([
    ['only a shipping address', {}, EXPECTED],
    [
      'a billing address',
      { billingAddress: CartAddressFixtures.withCountryWithoutProvinces },
      {
        ...EXPECTED,
        buyerAddress: CartAddressFixtures.withCountryWithoutProvinces,
      },
    ],
    [
      'two items with a shipping method each',
      {
        items: [
          ITEM_FIXTURE as ResolvedCart['items'][number],
          {
            ...(ITEM_FIXTURE as ResolvedCart['items'][number]),
            id: 'otherItem',
            shippingProfileId: 'otherProfile',
          },
        ],
        shippingMethods: [
          {
            ...(SHIPPING_METHOD_FIXTURE as ResolvedCart['shippingMethods'][number]),
            id: 'otherShippingMethod',
            shippingProfileId: 'otherProfile',
          },
          SHIPPING_METHOD_FIXTURE as ResolvedCart['shippingMethods'][number],
        ],
      },
      {
        ...EXPECTED,
        items: [
          ...EXPECTED.items,
          {
            ...(EXPECTED.items[0] as TaxableOrder['items'][number]),
            id: 'otherItem',
            shippingMethodId: 'otherShippingMethod',
          },
        ],
        shippingMethods: [
          {
            ...(EXPECTED
              .shippingMethods[0] as TaxableOrder['shippingMethods'][number]),
            id: 'otherShippingMethod',
          },
          ...EXPECTED.shippingMethods,
        ],
      },
    ],
  ])(
    'having %s',
    (_: string, cartFixture: Partial<ResolvedCart>, expected: TaxableOrder) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxableOrder(
            { ...ResolvedCartFixtures.withOrigins, ...cartFixture },
            '2026-12-31',
          );
        });

        it('should return the order', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe.each<[string, Partial<ResolvedCart>]>([
    ['no currency', { currency: null }],
    ['prices that may include taxes or not', { pricesIncludeTax: null }],
    ['no shipping address', { shippingAddress: null }],
    [
      'an item without a subtotal',
      {
        items: [
          {
            ...(ITEM_FIXTURE as ResolvedCart['items'][number]),
            subtotal: null,
          },
        ],
      },
    ],
    ['an item without a shipping method', { shippingMethods: [] }],
    [
      'a shipping method without an amount',
      {
        shippingMethods: [
          {
            ...(SHIPPING_METHOD_FIXTURE as ResolvedCart['shippingMethods'][number]),
            amount: null,
          },
        ],
      },
    ],
    [
      'a shipping method without an origin',
      { shippingMethods: ResolvedCartFixtures.any.shippingMethods },
    ],
  ])('having %s', (_: string, cartFixture: Partial<ResolvedCart>) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxableOrder(
          { ...ResolvedCartFixtures.withOrigins, ...cartFixture },
          '2026-12-31',
        );
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });
});
