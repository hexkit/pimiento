import { type ProductOption } from '../../domain/models/ProductOption.js';

export class ProductOptionFixtures {
  public static get any(): ProductOption {
    const fixture: ProductOption = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '70000000-0000-4000-8000-000000000001',
      isExclusive: false,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      title: 'Size',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
      values: [
        {
          id: '71000000-0000-4000-8000-000000000001',
          rank: 0,
          value: 'S',
        },
        {
          id: '71000000-0000-4000-8000-000000000002',
          rank: 1,
          value: 'M',
        },
      ],
    };

    return fixture;
  }

  public static get withIsExclusiveTrue(): ProductOption {
    const fixture: ProductOption = {
      ...ProductOptionFixtures.any,
      id: '70000000-0000-4000-8000-000000000002',
      isExclusive: true,
      title: 'Engraving',
      values: [
        {
          id: '71000000-0000-4000-8000-000000000003',
          rank: 0,
          value: 'Initials',
        },
      ],
    };

    return fixture;
  }
}
