import {
  type ShippingOption,
  type ShippingOptionPage,
} from '@pimiento/backend-http';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { FulfillmentSetFixtures } from './FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from './ServiceZoneFixtures.ts';
import { ShippingProfileFixtures } from './ShippingProfileFixtures.ts';

export class ShippingOptionFixtures {
  public static get any(): ShippingOption {
    const fixture: ShippingOption = {
      id: '8f5c2d4e-6a71-4293-8dae-2f3a4b5c6d7e',
      name: 'Express',
      priceSet: {
        id: '9a6d3e5f-7b82-4304-9ebf-3a4b5c6d7e8f',
        prices: [
          { currencyCode: CurrencyFixtures.any.code, decimals: 2, value: 1050 },
        ],
      },
      serviceZoneId: ServiceZoneFixtures.any.id,
      shippingProfileId: ShippingProfileFixtures.any.id,
      storeId: ShippingProfileFixtures.any.storeId,
    };

    return fixture;
  }

  public static get anyPage(): ShippingOptionPage {
    const fixture: ShippingOptionPage = {
      items: [ShippingOptionFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get anyServiceZoneChoice(): ServiceZoneChoice {
    const fixture: ServiceZoneChoice = {
      fulfillmentSetName: FulfillmentSetFixtures.any.name,
      id: ServiceZoneFixtures.any.id,
      name: ServiceZoneFixtures.any.name,
    };

    return fixture;
  }
}
