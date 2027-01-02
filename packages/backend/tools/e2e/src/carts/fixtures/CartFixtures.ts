import { type Cart, type CartItem } from '@pimiento/backend-http';

export class CartFixtures {
  public static get any(): Cart {
    const fixture: Cart = {
      billingAddress: null,
      completedAt: null,
      countryCode: 'ES',
      createdAt: '2026-12-30T10:00:00.000Z',
      currency: { code: 'eur', decimalDigits: 2 },
      id: 'e0000001-0000-4000-8000-000000000000',
      issues: [],
      items: [CartFixtures.anyItem],
      itemsSubtotal: null,
      pricesIncludeTax: null,
      shippingAddress: null,
      shippingMethods: [],
      shippingSubtotal: null,
      store: {
        id: 'e0000001-0000-4000-8000-000000000001',
        name: 'Corner shop',
      },
      taxes: null,
      total: null,
    };

    return fixture;
  }

  public static get anyItem(): CartItem {
    const fixture: CartItem = {
      id: 'e0000001-0000-4000-8000-000000000002',
      issues: [],
      productId: 'e0000001-0000-4000-8000-000000000003',
      productTitle: 'Plain shirt',
      productVariantId: 'e0000001-0000-4000-8000-000000000004',
      quantity: 1,
      shippingProfileId: null,
      subtotal: null,
      thumbnail: null,
      unitPrice: null,
      variantTitle: 'Plain shirt',
    };

    return fixture;
  }
}
