import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';

export class FulfillmentSetFixtures {
  public static get any(): FulfillmentSet {
    const fixture: FulfillmentSet = {
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '30000000-0000-4000-8000-000000000001',
      name: 'Shipping',
      stockLocationId: '60000000-0000-4000-8000-000000000001',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get withNamePickup(): FulfillmentSet {
    const fixture: FulfillmentSet = {
      ...FulfillmentSetFixtures.any,
      id: '30000000-0000-4000-8000-000000000002',
      name: 'Pickup',
    };

    return fixture;
  }
}
