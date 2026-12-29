import { type Product, type ProductPage } from '@pimiento/backend-http';

import { ShippingProfileFixtures } from '../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.ts';
import { ProductOptionFixtures } from './ProductOptionFixtures.ts';
import { ProductTermFixtures } from './ProductTermFixtures.ts';

export class ProductFixtures {
  public static get any(): Product {
    const fixture: Product = {
      categoryIds: [ProductCategoryFixtures.any.id],
      description: 'Knitted by hand.',
      effectiveTaxClass: ProductCategoryFixtures.any.effectiveTaxClass,
      handle: 'wool-sweater',
      height: 2,
      hsCode: '611011',
      id: '8e5c2d4e-6a71-42f3-8dae-899aabbccdde',
      images: [
        {
          id: '9f6d3e5f-7b82-4304-9ebf-9aabbccddeef',
          url: 'https://images.pimiento.test/front.png',
        },
        {
          id: 'a07e4f60-8c93-4415-8fc0-abbccddeeff0',
          url: 'https://images.pimiento.test/back.png',
        },
      ],
      length: 60,
      material: 'Wool',
      midCode: 'ESPIM123',
      options: [
        {
          optionId: ProductOptionFixtures.any.id,
          valueIds: ['c2906182-aeb5-4637-81e2-6d7e8f900112'],
        },
      ],
      originCountry: 'ES',
      shippingProfileId: ShippingProfileFixtures.any.id,
      status: 'published',
      storeId: StoreFixtures.any.id,
      subtitle: 'Warm and light',
      tagIds: [ProductTermFixtures.anyTag.id],
      thumbnail: 'https://images.pimiento.test/thumbnail.png',
      title: 'Wool sweater',
      typeId: ProductTermFixtures.anyType.id,
      weight: 0.4,
      width: 50,
    };

    return fixture;
  }

  public static get anyPage(): ProductPage {
    const fixture: ProductPage = {
      items: [ProductFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withNoOptionalFields(): Product {
    const fixture: Product = {
      ...ProductFixtures.any,
      categoryIds: [],
      description: null,
      effectiveTaxClass: null,
      height: null,
      hsCode: null,
      images: [],
      length: null,
      material: null,
      midCode: null,
      options: [],
      originCountry: null,
      shippingProfileId: null,
      status: 'draft',
      subtitle: null,
      tagIds: [],
      thumbnail: null,
      typeId: null,
      weight: null,
      width: null,
    };

    return fixture;
  }
}
