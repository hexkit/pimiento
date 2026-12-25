import {
  type ProductVariant,
  type ProductVariantPage,
} from '@pimiento/backend-http';

import { ProductFixtures } from './ProductFixtures.ts';

export class ProductVariantFixtures {
  public static get any(): ProductVariant {
    const fixture: ProductVariant = {
      barcode: '8412345678905',
      ean: '8412345678905',
      height: null,
      hsCode: null,
      id: 'b18f5071-9da4-4526-90d1-bccddeeff001',
      imageIds: ['9f6d3e5f-7b82-4304-9ebf-9aabbccddeef'],
      length: null,
      material: null,
      midCode: null,
      optionValueIds: ['c2906182-aeb5-4637-81e2-6d7e8f900112'],
      originCountry: null,
      priceSet: {
        id: 'c2906182-aeb5-4637-81e2-cddeeff00112',
        prices: [{ currencyCode: 'eur', decimals: 2, value: 4999 }],
      },
      productId: ProductFixtures.any.id,
      rank: 1,
      sku: 'SWEATER-RED',
      storeId: ProductFixtures.any.storeId,
      thumbnail: null,
      title: 'Red sweater',
      upc: null,
      weight: 0.5,
      width: null,
    };

    return fixture;
  }

  public static get anyPage(): ProductVariantPage {
    const fixture: ProductVariantPage = {
      items: [ProductVariantFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withNoOptionValueIds(): ProductVariant {
    const fixture: ProductVariant = {
      ...ProductVariantFixtures.any,
      optionValueIds: [],
    };

    return fixture;
  }
}
