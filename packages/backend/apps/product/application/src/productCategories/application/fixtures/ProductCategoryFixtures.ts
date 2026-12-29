import { type ProductCategory } from '../../domain/models/ProductCategory.js';

export class ProductCategoryFixtures {
  public static get any(): ProductCategory {
    const fixture: ProductCategory = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      description: 'Everything to wear',
      handle: 'clothing',
      id: '80000000-0000-4000-8000-000000000001',
      isActive: true,
      isInternal: false,
      mpath: '80000000-0000-4000-8000-000000000001',
      name: 'Clothing',
      parentCategoryId: null,
      rank: 0,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      taxClassId: 'c1000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get withParentCategoryId(): ProductCategory {
    const fixture: ProductCategory = {
      ...ProductCategoryFixtures.any,
      description: '',
      handle: 'shirts',
      id: '80000000-0000-4000-8000-000000000002',
      mpath:
        '80000000-0000-4000-8000-000000000001.80000000-0000-4000-8000-000000000002',
      name: 'Shirts',
      parentCategoryId: ProductCategoryFixtures.any.id,
      rank: 1,
      taxClassId: null,
    };

    return fixture;
  }
}
