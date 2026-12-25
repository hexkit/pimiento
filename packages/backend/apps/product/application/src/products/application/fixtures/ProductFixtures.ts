import { ProductCategoryFixtures } from '../../../productCategories/application/fixtures/ProductCategoryFixtures.js';
import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';
import { ProductTagFixtures } from '../../../productTags/application/fixtures/ProductTagFixtures.js';
import { ProductTypeFixtures } from '../../../productTypes/application/fixtures/ProductTypeFixtures.js';
import { type Product } from '../../domain/models/Product.js';
import { ProductStatus } from '../../domain/models/ProductStatus.js';

export class ProductFixtures {
  public static get any(): Product {
    const fixture: Product = {
      categoryIds: [ProductCategoryFixtures.any.id],
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      description: 'A light shirt',
      handle: 'linen-shirt',
      height: 2,
      hsCode: '620520',
      id: '90000000-0000-4000-8000-000000000001',
      images: [
        {
          id: '91000000-0000-4000-8000-000000000001',
          rank: 0,
          url: 'https://cdn.example.com/front.png',
        },
        {
          id: '91000000-0000-4000-8000-000000000002',
          rank: 1,
          url: 'https://cdn.example.com/back.png',
        },
      ],
      length: 30,
      material: 'Linen',
      midCode: 'ESEXAMPLE',
      options: [
        {
          optionId: ProductOptionFixtures.any.id,
          valueIds: ProductOptionFixtures.any.values.map(
            (value: ProductOptionValue): string => value.id,
          ),
        },
      ],
      originCountry: 'ES',
      shippingProfileId: '5f000000-0000-4000-8000-000000000001',
      status: ProductStatus.published,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      subtitle: 'For the summer',
      tagIds: [ProductTagFixtures.any.id],
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
      typeId: ProductTypeFixtures.any.id,
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
      weight: 0.2,
      width: 20,
    };

    return fixture;
  }

  public static get withRequiredFieldsOnly(): Product {
    const fixture: Product = {
      ...ProductFixtures.any,
      categoryIds: [],
      description: null,
      handle: 'gift-box',
      height: null,
      hsCode: null,
      id: '90000000-0000-4000-8000-000000000002',
      images: [],
      length: null,
      material: null,
      midCode: null,
      options: [],
      originCountry: null,
      shippingProfileId: null,
      status: ProductStatus.draft,
      subtitle: null,
      tagIds: [],
      thumbnail: null,
      title: 'Gift box',
      typeId: null,
      weight: null,
      width: null,
    };

    return fixture;
  }
}
