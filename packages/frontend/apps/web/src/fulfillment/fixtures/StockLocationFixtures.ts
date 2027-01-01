import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class StockLocationFixtures {
  public static get any(): StockLocation {
    const fixture: StockLocation = {
      address: {
        address1: 'Muelle de Uribitarte 1',
        address2: null,
        city: 'Bilbao',
        company: null,
        countryCode: 'ES',
        phone: null,
        postalCode: '48001',
        provinceCode: 'BI',
      },
      id: '8f5c2d4e-6071-4293-8dae-2f3a4b5c6d7e',
      name: 'Bilbao warehouse',
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get other(): StockLocation {
    const fixture: StockLocation = {
      ...StockLocationFixtures.any,
      id: '9a6d3e5f-7182-43a4-9ebf-3a4b5c6d7e8f',
      name: 'Madrid shop',
    };

    return fixture;
  }

  public static get anyPage(): StockLocationPage {
    const fixture: StockLocationPage = {
      items: [StockLocationFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}
