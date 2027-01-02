import {
  type Cart,
  type CartAddress,
  type CartItem,
  type CartPage,
} from '@pimiento/backend-http';

import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { PublishedProductFixtures } from '../../productDetails/fixtures/PublishedProductFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';

/** A cart for Portugal with two red shirts. */
export class CartFixtures {
  public static get any(): Cart {
    const fixture: Cart = {
      billingAddress: null,
      completedAt: null,
      countryCode: 'PT',
      createdAt: '2026-12-30T10:00:00.000Z',
      currency: { code: 'eur', decimalDigits: 2 },
      id: 'b0000000-0000-4000-8000-000000000001',
      issues: ['shipping-address-missing'],
      items: [CartFixtures.anyItem],
      itemsSubtotal: { currencyCode: 'eur', decimals: 2, value: 3998 },
      shippingAddress: null,
      shippingMethods: [],
      shippingSubtotal: { currencyCode: 'eur', decimals: 2, value: 0 },
      store: StoreFixtures.any,
      total: { currencyCode: 'eur', decimals: 2, value: 3998 },
    };

    return fixture;
  }

  public static get anyAddress(): CartAddress {
    const fixture: CartAddress = {
      address1: 'Rua Augusta 1',
      address2: null,
      city: 'Lisbon',
      company: null,
      countryCode: 'PT',
      firstName: 'Ada',
      lastName: 'Lovelace',
      phone: null,
      postalCode: '1100-048',
      provinceCode: null,
    };

    return fixture;
  }

  public static get anyChoice(): CartItemChoice {
    const fixture: CartItemChoice = {
      countryCode: 'PT',
      productId: PublishedProductFixtures.any.id,
      productVariantId: PublishedProductFixtures.redMediumVariant.id,
      quantity: 2,
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyItem(): CartItem {
    const fixture: CartItem = {
      id: 'b1000000-0000-4000-8000-000000000001',
      issues: ['shipping-method-missing'],
      productId: PublishedProductFixtures.any.id,
      productTitle: 'Linen shirt',
      productVariantId: PublishedProductFixtures.redMediumVariant.id,
      quantity: 2,
      shippingProfileId: 'b2000000-0000-4000-8000-000000000001',
      subtotal: { currencyCode: 'eur', decimals: 2, value: 3998 },
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      unitPrice: { currencyCode: 'eur', decimals: 2, value: 1999 },
      variantTitle: 'Linen shirt M Red',
    };

    return fixture;
  }

  public static get anyOpenCart(): OpenCart {
    const fixture: OpenCart = {
      cart: CartFixtures.any,
      storeCountries: StoreCountryFixtures.anyList,
      storeName: StoreFixtures.any.name,
    };

    return fixture;
  }

  public static get anyPage(): CartPage {
    const fixture: CartPage = {
      items: [CartFixtures.any],
      page: 1,
      pageSize: 10,
    };

    return fixture;
  }

  public static get anyPendingItem(): PendingCartItem {
    const fixture: PendingCartItem = {
      ...CartFixtures.anyChoice,
      id: 'b3000000-0000-4000-8000-000000000001',
    };

    return fixture;
  }

  public static get anotherPendingItem(): PendingCartItem {
    const fixture: PendingCartItem = {
      ...CartFixtures.anyPendingItem,
      id: 'b3000000-0000-4000-8000-000000000002',
      productId: '90000000-0000-4000-8000-000000000009',
      productVariantId: 'a0000000-0000-4000-8000-000000000009',
      quantity: 1,
    };

    return fixture;
  }

  public static get withCountryUs(): Cart {
    const fixture: Cart = { ...CartFixtures.any, countryCode: 'US' };

    return fixture;
  }

  public static get withCountryUsAndShippingAddress(): Cart {
    const fixture: Cart = {
      ...CartFixtures.withCountryUs,
      shippingAddress: { ...CartFixtures.anyAddress, countryCode: 'US' },
    };

    return fixture;
  }

  public static get withDeletedVariant(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      items: [
        {
          ...CartFixtures.anyItem,
          issues: ['product-variant-not-found'],
          subtotal: null,
          unitPrice: null,
        },
      ],
      itemsSubtotal: null,
      total: null,
    };

    return fixture;
  }

  public static get withNoItems(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      issues: ['no-items'],
      items: [],
      itemsSubtotal: { currencyCode: 'eur', decimals: 2, value: 0 },
      total: { currencyCode: 'eur', decimals: 2, value: 0 },
    };

    return fixture;
  }

  public static get withShippingAddress(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      shippingAddress: CartFixtures.anyAddress,
    };

    return fixture;
  }

  public static get withStoreGone(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      store: { id: 'b4000000-0000-4000-8000-000000000001', name: null },
    };

    return fixture;
  }
}
