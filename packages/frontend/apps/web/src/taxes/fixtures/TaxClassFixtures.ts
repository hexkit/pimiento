import { type TaxClass, type TaxClassPage } from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class TaxClassFixtures {
  public static get any(): TaxClass {
    const fixture: TaxClass = {
      id: 'c18f5a71-9da4-4526-90d1-5c6d7e8f9a01',
      name: 'Books',
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): TaxClassPage {
    const fixture: TaxClassPage = {
      items: [TaxClassFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}
