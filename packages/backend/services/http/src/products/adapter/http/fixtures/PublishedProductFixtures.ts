import {
  type PublishedProduct as HttpPublishedProduct,
  type PublishedProductVariant as HttpPublishedProductVariant,
} from '@pimiento/backend-http';
import {
  type PublishedProduct,
  type PublishedProductVariant,
} from '@pimiento/backend-product-grpc';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';

export class PublishedProductFixtures {
  public static get any(): PublishedProduct {
    const fixture: PublishedProduct = {
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: '90000000-0000-4000-8000-000000000001',
      images: [
        {
          id: '91000000-0000-4000-8000-000000000001',
          rank: 0,
          url: 'https://cdn.example.com/front.png',
        },
      ],
      isShippable: true,
      options: [
        {
          id: '70000000-0000-4000-8000-000000000001',
          title: 'Size',
          values: [
            {
              id: '71000000-0000-4000-8000-000000000001',
              rank: 0,
              value: 'S',
            },
          ],
        },
      ],
      storeId: StoreFixtures.any.id,
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get anyHttp(): HttpPublishedProduct {
    const fixture: HttpPublishedProduct = {
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: PublishedProductFixtures.any.id,
      images: [
        {
          id: '91000000-0000-4000-8000-000000000001',
          url: 'https://cdn.example.com/front.png',
        },
      ],
      isShippable: true,
      options: [
        {
          id: '70000000-0000-4000-8000-000000000001',
          title: 'Size',
          values: [{ id: '71000000-0000-4000-8000-000000000001', value: 'S' }],
        },
      ],
      store: { id: StoreFixtures.any.id, name: StoreFixtures.any.name },
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get anyHttpVariant(): HttpPublishedProductVariant {
    const fixture: HttpPublishedProductVariant = {
      id: PublishedProductFixtures.anyVariant.id,
      imageIds: PublishedProductFixtures.anyVariant.imageIds,
      optionValueIds: PublishedProductFixtures.anyVariant.optionValueIds,
      prices: [{ currencyCode: 'eur', decimals: 2, value: 1999 }],
      productId: PublishedProductFixtures.any.id,
      thumbnail: 'https://cdn.example.com/s.png',
      title: 'Linen shirt S',
    };

    return fixture;
  }

  public static get anyVariant(): PublishedProductVariant {
    const fixture: PublishedProductVariant = {
      id: 'a0000000-0000-4000-8000-000000000001',
      imageIds: ['91000000-0000-4000-8000-000000000001'],
      lowestPrices: [
        { amount: { decimals: 2, value: 1999n }, currencyCode: 'eur' },
      ],
      optionValueIds: ['71000000-0000-4000-8000-000000000001'],
      productId: PublishedProductFixtures.any.id,
      storeId: StoreFixtures.any.id,
      thumbnail: 'https://cdn.example.com/s.png',
      title: 'Linen shirt S',
    };

    return fixture;
  }

  public static get withRequiredFieldsOnly(): PublishedProduct {
    const fixture: PublishedProduct = {
      ...PublishedProductFixtures.any,
      description: undefined,
      images: [],
      isShippable: false,
      options: [],
      subtitle: undefined,
      thumbnail: undefined,
    };

    return fixture;
  }
}
