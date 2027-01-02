import {
  type Cart,
  type CartAddress,
  CartIssue,
  CartItemIssue,
  CartShippingMethodIssue,
  type CartShippingOption,
  type CartTax,
  CartTaxEffect,
} from '@pimiento/backend-cart-grpc';
import {
  type Cart as HttpCart,
  type CartAddress as HttpCartAddress,
  type CartAddressCreation,
  type CartShippingOption as HttpCartShippingOption,
  type CartTax as HttpCartTax,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';

export class CartFixtures {
  public static get any(): Cart {
    const fixture: Cart = {
      completedAt: undefined,
      countryCode: 'ES',
      createdAt: new Date('2026-12-30T10:00:00.000Z'),
      currency: { code: 'eur', decimalDigits: 2 },
      id: 'e0000001-0000-4000-8000-000000000000',
      issues: [],
      items: [
        {
          id: 'e0000001-0000-4000-8000-000000000001',
          issues: [],
          productId: 'e0000001-0000-4000-8000-000000000002',
          productTitle: 'Book',
          productVariantId: 'e0000001-0000-4000-8000-000000000003',
          quantity: 2,
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
          sku: 'SKU-1',
          subtotal: { currencyCode: 'eur', decimals: 2, value: 2100n },
          thumbnail: 'https://example.com/book.png',
          unitPrice: { currencyCode: 'eur', decimals: 3, value: 10500n },
          variantTitle: 'Paperback',
        },
      ],
      itemsSubtotal: { currencyCode: 'eur', decimals: 2, value: 2100n },
      pricesIncludeTax: true,
      shippingAddress: CartFixtures.anyAddress,
      shippingMethods: [
        {
          amount: { currencyCode: 'eur', decimals: 2, value: 495n },
          id: 'e0000001-0000-4000-8000-000000000005',
          issues: [],
          name: 'Standard',
          shippingOptionId: 'e0000001-0000-4000-8000-000000000006',
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
        },
      ],
      shippingSubtotal: { currencyCode: 'eur', decimals: 2, value: 495n },
      storeId: StoreFixtures.any.id,
      taxes: { taxedOn: '2026-12-31', taxes: [CartFixtures.anyTax] },
      taxLines: [],
      total: { currencyCode: 'eur', decimals: 2, value: 2595n },
      updatedAt: new Date('2026-12-30T11:00:00.000Z'),
      userId: UserFixtures.any.id,
    };

    return fixture;
  }

  public static get anyAddress(): CartAddress {
    const fixture: CartAddress = {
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
    };

    return fixture;
  }

  public static get anyAddressCreation(): CartAddressCreation {
    const fixture: CartAddressCreation = {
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
    };

    return fixture;
  }

  public static get anyAddressCreationWithRequiredFieldsOnly(): CartAddressCreation {
    const fixture: CartAddressCreation = {
      address1: 'Oude School 1',
      city: 'Oranjestad',
      countryCode: 'AW',
      firstName: 'Mina',
      lastName: 'Prieto',
    };

    return fixture;
  }

  public static get anyAddressWithRequiredFieldsOnly(): CartAddress {
    const fixture: CartAddress = {
      address1: 'Oude School 1',
      city: 'Oranjestad',
      countryCode: 'AW',
      firstName: 'Mina',
      lastName: 'Prieto',
    };

    return fixture;
  }

  public static get anyCartShippingOption(): CartShippingOption {
    const fixture: CartShippingOption = {
      amount: { currencyCode: 'eur', decimals: 2, value: 495n },
      id: 'e0000001-0000-4000-8000-000000000006',
      name: 'Standard',
      shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
    };

    return fixture;
  }

  public static get anyHttpAddress(): HttpCartAddress {
    const fixture: HttpCartAddress = {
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
    };

    return fixture;
  }

  public static get anyHttpAddressWithRequiredFieldsOnly(): HttpCartAddress {
    const fixture: HttpCartAddress = {
      address1: 'Oude School 1',
      address2: null,
      city: 'Oranjestad',
      company: null,
      countryCode: 'AW',
      firstName: 'Mina',
      lastName: 'Prieto',
      phone: null,
      postalCode: null,
      provinceCode: null,
    };

    return fixture;
  }

  public static get anyHttpCart(): HttpCart {
    const fixture: HttpCart = {
      billingAddress: null,
      completedAt: null,
      countryCode: 'ES',
      createdAt: '2026-12-30T10:00:00.000Z',
      currency: { code: 'eur', decimalDigits: 2 },
      id: 'e0000001-0000-4000-8000-000000000000',
      issues: [],
      items: [
        {
          id: 'e0000001-0000-4000-8000-000000000001',
          issues: [],
          productId: 'e0000001-0000-4000-8000-000000000002',
          productTitle: 'Book',
          productVariantId: 'e0000001-0000-4000-8000-000000000003',
          quantity: 2,
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
          subtotal: { currencyCode: 'eur', decimals: 2, value: 2100 },
          thumbnail: 'https://example.com/book.png',
          unitPrice: { currencyCode: 'eur', decimals: 3, value: 10500 },
          variantTitle: 'Paperback',
        },
      ],
      itemsSubtotal: { currencyCode: 'eur', decimals: 2, value: 2100 },
      pricesIncludeTax: true,
      shippingAddress: CartFixtures.anyHttpAddress,
      shippingMethods: [
        {
          amount: { currencyCode: 'eur', decimals: 2, value: 495 },
          id: 'e0000001-0000-4000-8000-000000000005',
          issues: [],
          name: 'Standard',
          shippingOptionId: 'e0000001-0000-4000-8000-000000000006',
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
        },
      ],
      shippingSubtotal: { currencyCode: 'eur', decimals: 2, value: 495 },
      store: StoreFixtures.any,
      taxes: [CartFixtures.anyHttpTax],
      total: { currencyCode: 'eur', decimals: 2, value: 2595 },
    };

    return fixture;
  }

  public static get anyHttpCartShippingOption(): HttpCartShippingOption {
    const fixture: HttpCartShippingOption = {
      amount: { currencyCode: 'eur', decimals: 2, value: 495 },
      id: 'e0000001-0000-4000-8000-000000000006',
      name: 'Standard',
      shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
    };

    return fixture;
  }

  public static get anyHttpTax(): HttpCartTax {
    const fixture: HttpCartTax = {
      amount: { currencyCode: 'eur', decimals: 2, value: 450 },
      effect: 'charge',
      isIncluded: true,
      name: 'IVA',
      rate: { decimals: 2, value: 21 },
      taxableAmount: { currencyCode: 'eur', decimals: 2, value: 2145 },
      taxId: 'e0000001-0000-4000-8000-000000000007',
    };

    return fixture;
  }

  public static get anyTax(): CartTax {
    const fixture: CartTax = {
      amount: { currencyCode: 'eur', decimals: 2, value: 450n },
      effect: CartTaxEffect.CART_TAX_EFFECT_CHARGE,
      included: true,
      name: 'IVA',
      taxableAmount: { currencyCode: 'eur', decimals: 2, value: 2145n },
      taxId: 'e0000001-0000-4000-8000-000000000007',
      treatment: { $case: 'rate', rate: { decimals: 2, value: 21n } },
    };

    return fixture;
  }

  public static get withCompletedAt(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      billingAddress: CartFixtures.anyAddressWithRequiredFieldsOnly,
      completedAt: new Date('2026-12-30T11:00:00.000Z'),
    };

    return fixture;
  }

  public static get withIssues(): Cart {
    const fixture: Cart = {
      ...CartFixtures.any,
      currency: undefined,
      issues: [CartIssue.CART_ISSUE_COUNTRY_NOT_SERVED],
      items: [
        {
          id: 'e0000001-0000-4000-8000-000000000001',
          issues: [CartItemIssue.CART_ITEM_ISSUE_PRODUCT_VARIANT_NOT_FOUND],
          productId: 'e0000001-0000-4000-8000-000000000002',
          productTitle: 'Book',
          productVariantId: 'e0000001-0000-4000-8000-000000000003',
          quantity: 2,
          variantTitle: 'Paperback',
        },
      ],
      itemsSubtotal: undefined,
      pricesIncludeTax: undefined,
      shippingAddress: undefined,
      shippingMethods: [
        {
          id: 'e0000001-0000-4000-8000-000000000005',
          issues: [
            CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_ADDRESS_NOT_COVERED,
          ],
          name: 'Standard',
          shippingOptionId: 'e0000001-0000-4000-8000-000000000006',
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
        },
      ],
      shippingSubtotal: undefined,
      taxes: undefined,
      total: undefined,
    };

    return fixture;
  }

  public static get httpCartWithIssues(): HttpCart {
    const fixture: HttpCart = {
      ...CartFixtures.anyHttpCart,
      currency: null,
      issues: ['country-not-served'],
      items: [
        {
          id: 'e0000001-0000-4000-8000-000000000001',
          issues: ['product-variant-not-found'],
          productId: 'e0000001-0000-4000-8000-000000000002',
          productTitle: 'Book',
          productVariantId: 'e0000001-0000-4000-8000-000000000003',
          quantity: 2,
          shippingProfileId: null,
          subtotal: null,
          thumbnail: null,
          unitPrice: null,
          variantTitle: 'Paperback',
        },
      ],
      itemsSubtotal: null,
      pricesIncludeTax: null,
      shippingAddress: null,
      shippingMethods: [
        {
          amount: null,
          id: 'e0000001-0000-4000-8000-000000000005',
          issues: ['shipping-address-not-covered'],
          name: 'Standard',
          shippingOptionId: 'e0000001-0000-4000-8000-000000000006',
          shippingProfileId: 'e0000001-0000-4000-8000-000000000004',
        },
      ],
      shippingSubtotal: null,
      taxes: null,
      total: null,
    };

    return fixture;
  }
}
