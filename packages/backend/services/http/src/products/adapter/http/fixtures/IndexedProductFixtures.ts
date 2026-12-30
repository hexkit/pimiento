import { type ProductSearchResult } from '@pimiento/backend-http';
import { type IndexedProduct } from '@pimiento/backend-product-grpc';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';

export class IndexedProductFixtures {
  public static get any(): IndexedProduct {
    const fixture: IndexedProduct = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: '90000000-0000-4000-8000-000000000001',
      lowestPrices: [
        { amount: { decimals: 2, value: 1999n }, currencyCode: 'eur' },
      ],
      storeId: StoreFixtures.any.id,
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get anySearchResult(): ProductSearchResult {
    const fixture: ProductSearchResult = {
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: IndexedProductFixtures.any.id,
      prices: [{ currencyCode: 'eur', decimals: 2, value: 1999 }],
      store: { id: StoreFixtures.any.id, name: StoreFixtures.any.name },
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get withRequiredFieldsOnly(): IndexedProduct {
    const fixture: IndexedProduct = {
      ...IndexedProductFixtures.any,
      description: undefined,
      lowestPrices: [],
      subtitle: undefined,
      thumbnail: undefined,
    };

    return fixture;
  }
}
