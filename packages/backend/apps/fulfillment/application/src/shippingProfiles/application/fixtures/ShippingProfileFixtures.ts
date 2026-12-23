import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';

export class ShippingProfileFixtures {
  public static get any(): ShippingProfile {
    const fixture: ShippingProfile = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '50000000-0000-4000-8000-000000000001',
      name: 'Standard',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get withNameFragile(): ShippingProfile {
    const fixture: ShippingProfile = {
      ...ShippingProfileFixtures.any,
      id: '50000000-0000-4000-8000-000000000002',
      name: 'Fragile',
    };

    return fixture;
  }
}
