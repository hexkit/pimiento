import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { StockLocationFixtures } from './StockLocationFixtures.js';

export class ShippingOptionFixtures {
  public static get any(): ShippingOption {
    return {
      id: '00000008-0000-4000-8000-000000000000',
      name: 'Current option',
      priceSetId: '0000000c-0000-4000-8000-000000000000',
      serviceZoneId: '0000000d-0000-4000-8000-000000000000',
      shippingProfileId: '00000009-0000-4000-8000-000000000000',
      stockLocationId: StockLocationFixtures.any.id,
      storeId: '00000002-0000-4000-8000-000000000000',
    };
  }
}
