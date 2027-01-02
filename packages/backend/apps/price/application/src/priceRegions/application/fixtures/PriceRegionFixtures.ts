import { type PriceRegion } from '../../domain/models/PriceRegion.js';

export class PriceRegionFixtures {
  public static get any(): PriceRegion {
    const fixture: PriceRegion = {
      createdAt: new Date('2026-12-24T00:00:00.000Z'),
      currencyCode: 'eur',
      id: '80000000-0000-4000-8000-000000000001',
      name: 'Eurozone',
      pricesIncludeTax: true,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-24T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get another(): PriceRegion {
    const fixture: PriceRegion = {
      ...PriceRegionFixtures.any,
      currencyCode: 'usd',
      id: '80000000-0000-4000-8000-000000000002',
      name: 'Dollar area',
      pricesIncludeTax: false,
    };

    return fixture;
  }
}
