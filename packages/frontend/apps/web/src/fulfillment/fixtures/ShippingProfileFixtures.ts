import {
  type ShippingProfile,
  type ShippingProfilePage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class ShippingProfileFixtures {
  public static get any(): ShippingProfile {
    const fixture: ShippingProfile = {
      id: '7e4b1c3d-5f60-4182-9c9d-1e2f3a4b5c6d',
      name: 'Standard',
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): ShippingProfilePage {
    const fixture: ShippingProfilePage = {
      items: [ShippingProfileFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}
