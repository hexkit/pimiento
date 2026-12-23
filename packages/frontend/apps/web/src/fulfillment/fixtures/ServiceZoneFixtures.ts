import { type ServiceZone, type ServiceZonePage } from '@pimiento/backend-http';

import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { FulfillmentSetFixtures } from './FulfillmentSetFixtures.ts';

export class ServiceZoneFixtures {
  public static get any(): ServiceZone {
    const fixture: ServiceZone = {
      fulfillmentSetId: FulfillmentSetFixtures.any.id,
      id: '7d1e2f3a-4b5c-4d6e-8f70-8a9b0c1d2e3f',
      name: 'Mainland Spain',
    };

    return fixture;
  }

  public static get anyPage(): ServiceZonePage {
    const fixture: ServiceZonePage = {
      items: [ServiceZoneFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get anyPath(): ServiceZonePath {
    const fixture: ServiceZonePath = {
      fulfillmentSetId: FulfillmentSetFixtures.any.id,
      serviceZoneId: ServiceZoneFixtures.any.id,
      storeId: FulfillmentSetFixtures.any.storeId,
    };

    return fixture;
  }
}
