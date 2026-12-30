import {
  type ProductCategory,
  type ProductCategoryPage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';

export class ProductCategoryFixtures {
  public static get any(): ProductCategory {
    const fixture: ProductCategory = {
      ancestors: [],
      description: 'Everything to wear.',
      effectiveTaxClass: {
        productCategoryId: '3907d8f9-152c-4dae-b859-344556677889',
        taxClassId: TaxClassFixtures.any.id,
      },
      handle: 'clothing',
      id: '3907d8f9-152c-4dae-b859-344556677889',
      isActive: true,
      isInternal: false,
      name: 'Clothing',
      parentCategoryId: null,
      rank: 0,
      storeId: StoreFixtures.any.id,
      taxClassId: TaxClassFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): ProductCategoryPage {
    const fixture: ProductCategoryPage = {
      items: [ProductCategoryFixtures.any],
      page: 1,
      pageSize: 50,
    };

    return fixture;
  }

  public static get withParentCategoryIdAny(): ProductCategory {
    const fixture: ProductCategory = {
      ...ProductCategoryFixtures.any,
      ancestors: [
        {
          id: ProductCategoryFixtures.any.id,
          name: ProductCategoryFixtures.any.name,
        },
      ],
      handle: 'sweaters',
      id: '4a18e90a-263d-4ebf-896a-45566778899a',
      name: 'Sweaters',
      parentCategoryId: ProductCategoryFixtures.any.id,
      taxClassId: null,
    };

    return fixture;
  }

  public static get withParentCategoryIdSweaters(): ProductCategory {
    const fixture: ProductCategory = {
      ...ProductCategoryFixtures.any,
      ancestors: [
        ...ProductCategoryFixtures.withParentCategoryIdAny.ancestors,
        {
          id: ProductCategoryFixtures.withParentCategoryIdAny.id,
          name: ProductCategoryFixtures.withParentCategoryIdAny.name,
        },
      ],
      handle: 'wool-sweaters',
      id: '5b29fa1b-374e-4fc0-9a7b-566778899aab',
      name: 'Wool sweaters',
      parentCategoryId: ProductCategoryFixtures.withParentCategoryIdAny.id,
      taxClassId: null,
    };

    return fixture;
  }
}
