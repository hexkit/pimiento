import { type ProductType } from '../../domain/models/ProductType.js';

export class ProductTypeFixtures {
  public static get any(): ProductType {
    const fixture: ProductType = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '60000000-0000-4000-8000-000000000001',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
      value: 'Shirt',
    };

    return fixture;
  }

  public static get withValueTrousers(): ProductType {
    const fixture: ProductType = {
      ...ProductTypeFixtures.any,
      id: '60000000-0000-4000-8000-000000000002',
      value: 'Trousers',
    };

    return fixture;
  }
}
