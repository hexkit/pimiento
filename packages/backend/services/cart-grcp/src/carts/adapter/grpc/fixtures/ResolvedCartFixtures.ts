import {
  type CartAddress,
  CartIssue,
  CartItemIssue,
  CartShippingMethodIssue,
  type ResolvedCart,
} from '@pimiento/backend-cart-application';

export class ResolvedCartFixtures {
  public static get any(): ResolvedCart {
    return {
      billingAddress: null,
      completedAt: null,
      countryCode: 'ES',
      createdAt: new Date('2026-12-30T10:00:00.000Z'),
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
          sku: 'SKU-1',
          subtotal: { decimals: 2, value: 2100n },
          thumbnail: 'https://example.com/book.png',
          unitPrice: { decimals: 3, value: 10500n },
          variantTitle: 'Paperback',
        },
      ],
      itemsSubtotal: { decimals: 2, value: 2100n },
      shippingAddress: ResolvedCartFixtures.anyAddress,
      shippingMethods: [
        {
          amount: { decimals: 2, value: 495n },
          id: '00000007-0000-4000-8000-000000000000',
          issues: [],
          name: 'Standard',
          shippingOptionId: '00000008-0000-4000-8000-000000000000',
          shippingProfileId: '00000009-0000-4000-8000-000000000000',
        },
      ],
      shippingSubtotal: { decimals: 2, value: 495n },
      storeId: '00000002-0000-4000-8000-000000000000',
      total: { decimals: 2, value: 2595n },
      updatedAt: new Date('2026-12-30T11:00:00.000Z'),
      userId: '00000003-0000-4000-8000-000000000000',
      version: 4,
    };
  }

  public static get anyAddress(): CartAddress {
    return {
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
  }

  public static get anyAddressWithRequiredFieldsOnly(): CartAddress {
    return {
      ...ResolvedCartFixtures.anyAddress,
      address2: null,
      company: null,
      phone: null,
      postalCode: null,
      provinceCode: null,
    };
  }

  public static get withCompletedAt(): ResolvedCart {
    return {
      ...ResolvedCartFixtures.any,
      completedAt: new Date('2026-12-30T11:00:00.000Z'),
    };
  }

  public static get withIssues(): ResolvedCart {
    const [item]: ResolvedCart['items'] = ResolvedCartFixtures.any.items;
    const [shippingMethod]: ResolvedCart['shippingMethods'] =
      ResolvedCartFixtures.any.shippingMethods;

    return {
      ...ResolvedCartFixtures.any,
      currency: null,
      issues: [CartIssue.countryNotServed],
      items: [
        {
          ...(item as ResolvedCart['items'][number]),
          issues: [CartItemIssue.productNotPublished],
          shippingProfileId: null,
          sku: null,
          subtotal: null,
          thumbnail: null,
          unitPrice: null,
        },
      ],
      itemsSubtotal: null,
      shippingAddress: null,
      shippingMethods: [
        {
          ...(shippingMethod as ResolvedCart['shippingMethods'][number]),
          amount: null,
          issues: [CartShippingMethodIssue.shippingAddressNotCovered],
        },
      ],
      shippingSubtotal: null,
      total: null,
    };
  }
}
