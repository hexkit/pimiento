import {
  type FulfillmentSet,
  type FulfillmentSetPage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from './StockLocationFixtures.ts';

export class FulfillmentSetFixtures {
  public static get any(): FulfillmentSet {
    const fixture: FulfillmentSet = {
      id: '5c2f9a1b-3d4e-4f60-8a7b-9c0d1e2f3a4b',
      name: 'Home delivery',
      stockLocationId: StockLocationFixtures.any.id,
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): FulfillmentSetPage {
    const fixture: FulfillmentSetPage = {
      items: [FulfillmentSetFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}
