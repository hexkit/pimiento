import { StockLocationFixtures } from '../../../fulfillment/application/fixtures/StockLocationFixtures.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { CartIssue } from '../../domain/models/CartIssue.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { type ResolvedCartShippingMethod } from '../../domain/models/ResolvedCartShippingMethod.js';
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
          taxClassId: CatalogItemsFixtures.anyProduct.taxClassId,
          thumbnail: 'https://example.com/product.png',
          unitPrice: { decimals: 2, value: 1050n },
          variantTitle: 'Current variant',
        },
      ],
      itemsSubtotal: { decimals: 2, value: 2100n },
      pricesIncludeTax: true,
      shippingMethods: [
        {
          ...CartFixtures.anyShippingMethod,
          amount: { decimals: 2, value: 495n },
          issues: [],
          name: 'Current option',
          stockLocationId: StockLocationFixtures.any.id,
        },
      ],
      shippingSubtotal: { decimals: 2, value: 495n },
      taxes: null,
    };
  }

  public static get new(): ResolvedCart {
    return {
      ...ResolvedCartFixtures.withoutItems,
      updatedAt: CartFixtures.any.createdAt,
      version: 0,
    };
  }

  public static get withOrigins(): ResolvedCart {
    return {
      ...ResolvedCartFixtures.any,
      shippingMethods: ResolvedCartFixtures.any.shippingMethods.map(
        (
          shippingMethod: ResolvedCartShippingMethod,
        ): ResolvedCartShippingMethod => ({
          ...shippingMethod,
          originAddress: StockLocationFixtures.any.address,
        }),
      ),
    };
  }

  public static get withTaxes(): ResolvedCart {
    return {
      ...ResolvedCartFixtures.withOrigins,
      taxedOn: '2026-12-31',
      taxes: [TaxFixtures.any],
      taxLines: [TaxFixtures.anyItemLine, TaxFixtures.anyShippingMethodLine],
      total: { decimals: 2, value: 2595n },
    };
  }

  public static get withoutItems(): ResolvedCart {
    return {
      ...CartFixtures.withoutItems,
      currency: { code: 'eur', decimalDigits: 2 },
      issues: [CartIssue.noItems],
      items: [],
      itemsSubtotal: { decimals: 2, value: 0n },
      pricesIncludeTax: true,
      shippingMethods: [],
      shippingSubtotal: { decimals: 2, value: 0n },
      taxes: null,
    };
  }
}
