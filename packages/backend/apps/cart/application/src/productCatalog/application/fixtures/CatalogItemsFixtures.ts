import { type CatalogItems } from '../../domain/models/CatalogItems.js';
import { type CatalogProduct } from '../../domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../domain/models/CatalogProductVariant.js';

export class CatalogItemsFixtures {
  public static get any(): CatalogItems {
    return CatalogItemsFixtures.withProduct(CatalogItemsFixtures.anyProduct);
  }

  public static get anyProduct(): CatalogProduct {
    return {
      id: '00000005-0000-4000-8000-000000000000',
      isPublished: true,
      shippingProfileId: '00000009-0000-4000-8000-000000000000',
      taxClassId: '0000000f-0000-4000-8000-000000000000',
      thumbnail: 'https://example.com/product.png',
      title: 'Current product',
    };
  }

  public static get anyProductVariant(): CatalogProductVariant {
    return {
      id: '00000006-0000-4000-8000-000000000000',
      priceSetId: '0000000b-0000-4000-8000-000000000000',
      productId: '00000005-0000-4000-8000-000000000000',
      sku: 'SKU-1',
      storeId: '00000002-0000-4000-8000-000000000000',
      thumbnail: null,
      title: 'Current variant',
    };
  }

  public static get empty(): CatalogItems {
    return {
      productById: new Map<string, CatalogProduct>(),
      productVariantById: new Map<string, CatalogProductVariant>(),
    };
  }

  public static withProduct(
    product: CatalogProduct,
    productVariant: CatalogProductVariant = CatalogItemsFixtures.anyProductVariant,
  ): CatalogItems {
    return {
      productById: new Map<string, CatalogProduct>([[product.id, product]]),
      productVariantById: new Map<string, CatalogProductVariant>([
        [productVariant.id, productVariant],
      ]),
    };
  }
}
