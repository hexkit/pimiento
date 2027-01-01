import { CartIssue } from '../../domain/models/CartIssue.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { CartFixtures } from './CartFixtures.js';

export class ResolvedCartFixtures {
  public static get any(): ResolvedCart {
    return {
      ...CartFixtures.any,
      currency: { code: 'eur', decimalDigits: 2 },
      issues: [],
      items: [
        {
          id: CartFixtures.anyItem.id,
          issues: [],
          productId: CartFixtures.anyItem.productId,
          productTitle: 'Current product',
          productVariantId: CartFixtures.anyItem.productVariantId,
          quantity: 2,
          shippingProfileId: '00000009-0000-4000-8000-000000000000',
          sku: 'SKU-1',
          subtotal: { decimals: 2, value: 2100n },
          thumbnail: 'https://example.com/product.png',
          unitPrice: { decimals: 2, value: 1050n },
          variantTitle: 'Current variant',
        },
      ],
      itemsSubtotal: { decimals: 2, value: 2100n },
      shippingMethods: [
        {
          ...CartFixtures.anyShippingMethod,
          amount: { decimals: 2, value: 495n },
          issues: [],
          name: 'Current option',
        },
      ],
      shippingSubtotal: { decimals: 2, value: 495n },
      total: { decimals: 2, value: 2595n },
    };
  }

  public static get new(): ResolvedCart {
    return {
      ...ResolvedCartFixtures.withoutItems,
      updatedAt: CartFixtures.any.createdAt,
      version: 0,
    };
  }

  public static get withoutItems(): ResolvedCart {
    return {
      ...CartFixtures.withoutItems,
      currency: { code: 'eur', decimalDigits: 2 },
      issues: [CartIssue.noItems],
      items: [],
      itemsSubtotal: { decimals: 2, value: 0n },
      shippingMethods: [],
      shippingSubtotal: { decimals: 2, value: 0n },
      total: { decimals: 2, value: 0n },
    };
  }
}
