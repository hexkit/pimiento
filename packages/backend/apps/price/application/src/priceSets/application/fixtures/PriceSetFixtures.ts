import { type PriceSet } from '../../domain/models/PriceSet.js';

export class PriceSetFixtures {
  public static get any(): PriceSet {
    const fixture: PriceSet = {
      createdAt: new Date('2026-12-23T00:00:00.000Z'),
      id: '60000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-23T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get another(): PriceSet {
    const fixture: PriceSet = {
      ...PriceSetFixtures.any,
      id: '60000000-0000-4000-8000-000000000002',
    };

    return fixture;
  }
}
