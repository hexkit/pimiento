import { type StockLocation } from '../../domain/models/StockLocation.js';

export class StockLocationFixtures {
  public static get any(): StockLocation {
    return {
      address: {
        city: 'Getafe',
        countryCode: 'ES',
        postalCode: '28901',
        provinceCode: 'M',
      },
      id: '0000000e-0000-4000-8000-000000000000',
    };
  }
}
