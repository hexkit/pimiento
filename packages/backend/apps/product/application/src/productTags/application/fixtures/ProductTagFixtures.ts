import { type ProductTag } from '../../domain/models/ProductTag.js';

export class ProductTagFixtures {
  public static get any(): ProductTag {
    const fixture: ProductTag = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '50000000-0000-4000-8000-000000000001',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
      value: 'Summer',
    };

    return fixture;
  }

  public static get withValueSale(): ProductTag {
    const fixture: ProductTag = {
      ...ProductTagFixtures.any,
      id: '50000000-0000-4000-8000-000000000002',
      value: 'Sale',
    };

    return fixture;
  }
}
