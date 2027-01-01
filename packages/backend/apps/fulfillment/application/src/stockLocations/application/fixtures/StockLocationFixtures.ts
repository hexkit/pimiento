import { type StockLocation } from '../../domain/models/StockLocation.js';

export class StockLocationFixtures {
  public static get any(): StockLocation {
    const fixture: StockLocation = {
      address: {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
      createdAt: new Date('2026-12-20T00:00:00.000Z'),
      id: '60000000-0000-4000-8000-000000000001',
      name: 'Madrid warehouse',
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-20T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get withNameLisbonShop(): StockLocation {
    const fixture: StockLocation = {
      ...StockLocationFixtures.any,
      id: '60000000-0000-4000-8000-000000000002',
      name: 'Lisbon shop',
    };

    return fixture;
  }

  public static get withInvalidAddress(): StockLocation {
    const fixture: StockLocation = {
      ...StockLocationFixtures.any,
      address: {
        ...StockLocationFixtures.any.address,
        countryCode: 'XX',
      },
    };

    return fixture;
  }
}
