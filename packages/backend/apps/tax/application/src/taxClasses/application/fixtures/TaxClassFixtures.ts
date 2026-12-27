import { type TaxClass } from '../../domain/models/TaxClass.js';

export class TaxClassFixtures {
  public static get another(): TaxClass {
    return {
      ...TaxClassFixtures.any,
      id: 'c1000000-0000-4000-8000-000000000002',
      name: 'Shipping',
    };
  }

  public static get any(): TaxClass {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c1000000-0000-4000-8000-000000000001',
      name: 'Books',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
    };
  }
}
