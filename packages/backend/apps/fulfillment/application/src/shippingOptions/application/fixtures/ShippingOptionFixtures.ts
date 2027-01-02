import { PriceSetFixtures } from '../../../priceSets/application/fixtures/PriceSetFixtures.js';
import { ServiceZoneFixtures } from '../../../serviceZones/application/fixtures/ServiceZoneFixtures.js';
import { ShippingProfileFixtures } from '../../../shippingProfiles/application/fixtures/ShippingProfileFixtures.js';
import { StockLocationFixtures } from '../../../stockLocations/application/fixtures/StockLocationFixtures.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { type CreateShippingOptionCommand } from '../models/CreateShippingOptionCommand.js';
import { type PricedShippingOption } from '../models/PricedShippingOption.js';

export class ShippingOptionFixtures {
  public static get any(): ShippingOption {
    const fixture: ShippingOption = {
      ...ShippingOptionFixtures.anyPriced,
      createdAt: new Date('2026-12-24T00:00:00.000Z'),
      stockLocationId: StockLocationFixtures.any.id,
      updatedAt: new Date('2026-12-24T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyCreateCommand(): CreateShippingOptionCommand {
    const fixture: CreateShippingOptionCommand = {
      id: ShippingOptionFixtures.anyPriced.id,
      name: ShippingOptionFixtures.anyPriced.name,
      priceSet: PriceSetFixtures.anyToCreate,
      serviceZoneId: ShippingOptionFixtures.anyPriced.serviceZoneId,
      shippingProfileId: ShippingOptionFixtures.anyPriced.shippingProfileId,
    };

    return fixture;
  }

  public static get anyPriced(): PricedShippingOption {
    const fixture: PricedShippingOption = {
      id: '60000000-0000-4000-8000-000000000001',
      name: 'Express',
      priceSetId: PriceSetFixtures.anyId,
      serviceZoneId: ServiceZoneFixtures.any.id,
      shippingProfileId: ShippingProfileFixtures.any.id,
      storeId: ShippingProfileFixtures.any.storeId,
    };

    return fixture;
  }
}
