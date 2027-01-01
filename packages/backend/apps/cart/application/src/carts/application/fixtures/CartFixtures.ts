import { type Cart } from '../../domain/models/Cart.js';
import { type CartItem } from '../../domain/models/CartItem.js';
import { type CartShippingMethod } from '../../domain/models/CartShippingMethod.js';
import { CartAddressFixtures } from './CartAddressFixtures.js';

export class CartFixtures {
  public static get any(): Cart {
    return {
      billingAddress: null,
      completedAt: null,
      countryCode: 'ES',
      createdAt: new Date('2026-12-30T10:00:00.000Z'),
      currency: null,
      id: '00000001-0000-4000-8000-000000000000',
      items: [CartFixtures.anyItem],
      shippingAddress: CartAddressFixtures.any,
      shippingMethods: [CartFixtures.anyShippingMethod],
      storeId: '00000002-0000-4000-8000-000000000000',
      updatedAt: new Date('2026-12-30T11:00:00.000Z'),
      userId: '00000003-0000-4000-8000-000000000000',
      version: 4,
    };
  }

  public static get anyItem(): CartItem {
    return {
      id: '00000004-0000-4000-8000-000000000000',
      productId: '00000005-0000-4000-8000-000000000000',
      productTitle: 'Stored product',
      productVariantId: '00000006-0000-4000-8000-000000000000',
      quantity: 2,
      shippingProfileId: null,
      sku: null,
      thumbnail: 'https://example.com/stored.png',
      unitPrice: null,
      variantTitle: 'Stored variant',
    };
  }

  public static get anyShippingMethod(): CartShippingMethod {
    return {
      amount: null,
      id: '00000007-0000-4000-8000-000000000000',
      name: 'Stored option',
      shippingOptionId: '00000008-0000-4000-8000-000000000000',
      shippingProfileId: '00000009-0000-4000-8000-000000000000',
    };
  }

  public static get withCompletedAt(): Cart {
    return {
      ...CartFixtures.any,
      completedAt: new Date('2026-12-30T11:00:00.000Z'),
      currency: { code: 'eur', decimalDigits: 2 },
      id: '0000000a-0000-4000-8000-000000000000',
      items: [
        {
          ...CartFixtures.anyItem,
          shippingProfileId: '00000009-0000-4000-8000-000000000000',
          sku: 'SKU-1',
          unitPrice: { decimals: 2, value: 1050n },
        },
      ],
      shippingMethods: [
        {
          ...CartFixtures.anyShippingMethod,
          amount: { decimals: 2, value: 495n },
        },
      ],
    };
  }

  public static get withoutItems(): Cart {
    return {
      ...CartFixtures.any,
      items: [],
      shippingAddress: null,
      shippingMethods: [],
    };
  }
}
