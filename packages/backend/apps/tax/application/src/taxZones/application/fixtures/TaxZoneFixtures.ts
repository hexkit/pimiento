import { TaxZoneAreaFixtures } from '../../domain/fixtures/TaxZoneAreaFixtures.js';
import { type TaxZone } from '../../domain/models/TaxZone.js';

export class TaxZoneFixtures {
  public static get another(): TaxZone {
    return {
      ...TaxZoneFixtures.any,
      areas: [TaxZoneAreaFixtures.any],
      id: 'a1000000-0000-4000-8000-000000000002',
      name: 'Spain with its islands',
    };
  }

  public static get any(): TaxZone {
    return {
      areas: [
        TaxZoneAreaFixtures.any,
        TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode,
      ],
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'a1000000-0000-4000-8000-000000000001',
      name: 'Mainland Spain',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
    };
  }
}
